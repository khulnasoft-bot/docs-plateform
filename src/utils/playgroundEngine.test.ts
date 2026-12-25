import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialVirtualFS,
  executePlaygroundCommand,
  resolveAgentGraph,
} from './playgroundEngine';

test('resolveAgentGraph gates page_on_call to enterprise plan', () => {
  const fs = createInitialVirtualFS();

  const ent = resolveAgentGraph(fs, 'enterprise');
  assert.equal(ent.model, 'anthropic/claude-opus-4.5');
  assert.ok(ent.activeTools.includes('page_on_call'));
  assert.equal(ent.excludedTools.length, 0);

  const pro = resolveAgentGraph(fs, 'pro');
  assert.equal(pro.model, 'openai/gpt-5-mini');
  assert.ok(!pro.activeTools.includes('page_on_call'));
  assert.ok(pro.excludedTools.includes('page_on_call'));
});

test('udr add tool mutates virtual FS and shows up in udr inspect and udr run', () => {
  const fs0 = createInitialVirtualFS();
  const added = executePlaygroundCommand('udr add tool lookup_invoice', fs0, 'pro');
  assert.equal(added.entry.status, 'ok');
  assert.equal(added.createdPath, 'agent/tools/lookup_invoice.ts');
  assert.ok(added.fs['agent/tools/lookup_invoice.ts']);

  const inspected = executePlaygroundCommand('udr inspect --plan pro', added.fs, 'enterprise');
  assert.ok(inspected.entry.lines.some((l) => l.includes('lookup_invoice')));

  const run = executePlaygroundCommand(
    'udr run "Check lookup invoice status" --plan pro',
    added.fs,
    'pro',
  );
  assert.equal(run.entry.status, 'ok');
  assert.ok(run.entry.lines.some((l) => l.includes('lookup_invoice')));
});

test('udr ls, udr cat, udr eval, and udr rm operate cleanly with validation errors', () => {
  const fs0 = createInitialVirtualFS();

  const ls = executePlaygroundCommand('udr ls agent/tools', fs0, 'enterprise');
  assert.equal(ls.entry.status, 'ok');
  assert.ok(ls.entry.lines.some((l) => l.includes('lookup_order.ts')));

  const missingCat = executePlaygroundCommand('udr cat agent/nope.ts', fs0, 'enterprise');
  assert.equal(missingCat.entry.status, 'error');

  const evalRes = executePlaygroundCommand('udr eval', fs0, 'enterprise');
  assert.equal(evalRes.entry.status, 'ok');
  assert.ok(evalRes.entry.lines[0]?.includes('4/4'));

  const rmPkg = executePlaygroundCommand('udr rm package.json', fs0, 'enterprise');
  assert.equal(rmPkg.entry.status, 'error');

  const rmTool = executePlaygroundCommand('udr rm agent/tools/page_on_call.ts', fs0, 'enterprise');
  assert.equal(rmTool.entry.status, 'ok');
  assert.equal(rmTool.fs['agent/tools/page_on_call.ts'], undefined);
});

test('unknown command returns actionable error message', () => {
  const fs0 = createInitialVirtualFS();
  const res = executePlaygroundCommand('udr bogus-cmd', fs0, 'enterprise');
  assert.equal(res.entry.status, 'error');
  assert.ok(res.entry.lines.some((l) => l.includes('Unknown command')));
});
