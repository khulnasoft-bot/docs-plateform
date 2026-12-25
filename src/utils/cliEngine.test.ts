import test from 'node:test';
import assert from 'node:assert/strict';
import { CLI_COMMANDS, filterCliCommands } from '../data/cliData';
import {
  createInitialCliState,
  executeCliCommand,
  getCliSuggestions,
  hydrateCliState,
  maskToken,
} from './cliEngine';

test('filterCliCommands matches by name, summary, alias, and category', () => {
  assert.equal(filterCliCommands(CLI_COMMANDS, '').length, CLI_COMMANDS.length);
  const deployMatches = filterCliCommands(CLI_COMMANDS, 'deploy');
  assert.ok(deployMatches.some((c) => c.id === 'deploy'));
  const aliasMatches = filterCliCommands(CLI_COMMANDS, 'list');
  assert.ok(aliasMatches.some((c) => c.id === 'ls'));
  const configMatches = filterCliCommands(CLI_COMMANDS, 'profile');
  assert.ok(configMatches.some((c) => c.id === 'config'));
});

test('executeCliCommand handles stateful deploy, env, add, domains, and firewall commands', () => {
  let state = createInitialCliState();

  const added = executeCliCommand('udr add tool check_quota', state);
  state = added.nextState;
  assert.ok(state.files.includes('agent/tools/check_quota.ts'));

  const envAdd = executeCliCommand('udr env add NEW_FLAG true --target preview', state);
  state = envAdd.nextState;
  assert.ok(state.envVars.some((v) => v.key === 'NEW_FLAG' && v.target === 'preview'));

  const envRm = executeCliCommand('udr env rm NEW_FLAG', state);
  state = envRm.nextState;
  assert.equal(state.envVars.some((v) => v.key === 'NEW_FLAG'), false);

  const initialDeploys = state.deployments.length;
  const deployed = executeCliCommand('udr deploy --prod', state);
  state = deployed.nextState;
  assert.equal(state.deployments.length, initialDeploys + 1);
  assert.equal(state.deployments[0]?.target, 'production');

  const fwOn = executeCliCommand('udr firewall attack-mode on', state);
  state = fwOn.nextState;
  assert.equal(state.attackChallengeMode, true);
});

test('executeCliCommand manages config profiles and masked credentials safely', () => {
  assert.equal(maskToken(''), 'not configured');
  assert.match(maskToken('udr_tok_98ab76cd54ef'), /••••54ef$/);

  let state = createInitialCliState();
  const initialCount = state.profiles.length;

  const added = executeCliCommand(
    'udr config add prod-eu --team acme-eu --base-url https://eu.api.acme.dev --project docs-eu',
    state,
  );
  state = added.nextState;
  assert.equal(state.profiles.length, initialCount + 1);

  const rotated = executeCliCommand('udr config set-token prod-eu udr_live_1234567890abcd', state);
  state = rotated.nextState;
  assert.match(state.profiles.find((p) => p.name === 'prod-eu')!.tokenMask, /••••abcd$/);

  const switched = executeCliCommand('udr config use prod-eu', state);
  state = switched.nextState;
  assert.equal(state.activeProfile, 'prod-eu');
  assert.equal(state.teamSlug, 'acme-eu');
  assert.equal(state.linkedProject, 'docs-eu');

  const updated = executeCliCommand('udr config set email eu-ops@acme.dev', state);
  state = updated.nextState;
  assert.equal(state.userEmail, 'eu-ops@acme.dev');

  const got = executeCliCommand('udr config get baseUrl', state);
  assert.equal(got.lines[1]?.text, 'https://eu.api.acme.dev');

  const jsonRes = executeCliCommand('udr config ls --json', state);
  const parsed = JSON.parse(jsonRes.lines[1]?.text || '{}') as { activeProfile: string };
  assert.equal(parsed.activeProfile, 'prod-eu');

  const rmProd = executeCliCommand('udr config rm prod-eu', state);
  state = rmProd.nextState;
  assert.equal(state.activeProfile, 'default');

  const rmStaging = executeCliCommand('udr config rm staging', state);
  state = rmStaging.nextState;
  const rmLast = executeCliCommand('udr config rm default', state);
  assert.equal(rmLast.lines[1]?.kind, 'err');
  assert.equal(rmLast.nextState.profiles.length, 1);
});

test('executeCliCommand supports --json output, clear, reset, and error handling', () => {
  const state = createInitialCliState();
  const whoamiJson = executeCliCommand('udr whoami --json', state);
  const parsed = JSON.parse(whoamiJson.lines[1]?.text || '{}') as { email: string };
  assert.equal(parsed.email, state.userEmail);

  const unknown = executeCliCommand('udr bogus', state);
  assert.equal(unknown.lines[1]?.kind, 'err');

  const cleared = executeCliCommand('clear', state);
  assert.equal(cleared.clear, true);

  const reset = executeCliCommand('reset', state);
  assert.equal(reset.reset, true);
});

test('hydrateCliState and getCliSuggestions handle edge cases safely', () => {
  const hydrated = hydrateCliState({ linkedProject: 'custom-app', attackChallengeMode: true });
  assert.equal(hydrated.linkedProject, 'custom-app');
  assert.equal(hydrated.attackChallengeMode, true);
  assert.ok(hydrated.files.length > 0);
  assert.ok(hydrated.profiles.length >= 2);
  assert.equal(hydrated.activeProfile, 'default');

  const suggestions = getCliSuggestions('udr d');
  assert.ok(suggestions.includes('udr deploy'));
  assert.ok(suggestions.includes('udr domains'));

  const cfgSuggestions = getCliSuggestions('udr c');
  assert.ok(cfgSuggestions.includes('udr config'));
});
