import { CLI_COMMANDS } from '../data/cliData';

export interface CliLine {
  kind: 'cmd' | 'out' | 'success' | 'warn' | 'err' | 'muted';
  text: string;
}

export interface CliDeployment {
  id: string;
  url: string;
  target: 'production' | 'preview';
  createdAt: string;
  project: string;
}

export interface CliEnvEntry {
  key: string;
  target: string;
  updatedAt: string;
}

export interface CliProfile {
  name: string;
  email: string;
  teamSlug: string;
  baseUrl: string;
  defaultProject: string;
  tokenMask: string;
  updatedAt: string;
}

export interface CliWorkspaceState {
  version: string;
  activeProfile: string;
  profiles: CliProfile[];
  userEmail: string;
  teamSlug: string;
  linkedProject: string;
  files: string[];
  envVars: CliEnvEntry[];
  domains: { name: string; verified: boolean }[];
  deployments: CliDeployment[];
  attackChallengeMode: boolean;
}

export interface CliExecutionResult {
  lines: CliLine[];
  nextState: CliWorkspaceState;
  clear?: boolean;
  reset?: boolean;
}

export const CLI_VERSION = '2.4.1';

export function maskToken(raw: string): string {
  const clean = raw.trim();
  if (!clean) return 'not configured';
  if (clean.length <= 6) return '••••••';
  const prefix = clean.slice(0, Math.min(8, clean.indexOf('_', 4) > 0 ? clean.indexOf('_', 4) + 1 : 4));
  const suffix = clean.slice(-4);
  return `${prefix}••••${suffix}`;
}

export function createInitialCliState(): CliWorkspaceState {
  const defaultProfiles: CliProfile[] = [
    {
      name: 'default',
      email: 'alex@acme.dev',
      teamSlug: 'acme-platform',
      baseUrl: 'https://api.vercel.com',
      defaultProject: 'udr-docs',
      tokenMask: 'vrc_demo_••••8a9f',
      updatedAt: '2026-12-24',
    },
    {
      name: 'staging',
      email: 'bot-ci@acme.dev',
      teamSlug: 'acme-staging',
      baseUrl: 'https://staging.api.acme.dev',
      defaultProject: 'udr-docs-staging',
      tokenMask: 'udr_stg_••••3c12',
      updatedAt: '2026-12-21',
    },
  ];

  return {
    version: CLI_VERSION,
    activeProfile: 'default',
    profiles: defaultProfiles,
    userEmail: 'alex@acme.dev',
    teamSlug: 'acme-platform',
    linkedProject: 'udr-docs',
    files: [
      'agent/agent.ts',
      'agent/instructions.md',
      'agent/tools/search_docs.ts',
      'agent/tools/run_check.ts',
      'agent/skills/triage/SKILL.md',
      'agent/schedules/nightly_eval.ts',
      '.github/workflows/deploy.yml',
      'package.json',
    ],
    envVars: [
      { key: 'SITE_URL', target: 'production', updatedAt: '2026-12-24' },
      { key: 'WEBHOOK_SIGNING_SECRET', target: 'production', updatedAt: '2026-12-22' },
      { key: 'LOG_LEVEL', target: 'preview', updatedAt: '2026-12-20' },
    ],
    domains: [
      { name: 'docs.acme.dev', verified: true },
      { name: 'api.acme.dev', verified: true },
    ],
    deployments: [
      {
        id: 'dpl_9f1a2b',
        url: 'https://udr-docs.acme.dev',
        target: 'production',
        createdAt: '2026-12-24 19:40',
        project: 'udr-docs',
      },
      {
        id: 'dpl_8c4e7d',
        url: 'https://udr-docs-pr-42.preview.acme.dev',
        target: 'preview',
        createdAt: '2026-12-24 18:15',
        project: 'udr-docs',
      },
    ],
    attackChallengeMode: false,
  };
}

export function hydrateCliState(raw: unknown): CliWorkspaceState {
  const base = createInitialCliState();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Partial<CliWorkspaceState>;
  const profiles =
    Array.isArray(obj.profiles) && obj.profiles.length > 0
      ? obj.profiles.filter((p): p is CliProfile => Boolean(p && typeof p.name === 'string'))
      : base.profiles;
  const activeProfile =
    typeof obj.activeProfile === 'string' && profiles.some((p) => p.name === obj.activeProfile)
      ? obj.activeProfile
      : profiles[0].name;
  const activeObj = profiles.find((p) => p.name === activeProfile) ?? profiles[0];

  return {
    version: CLI_VERSION,
    activeProfile,
    profiles,
    userEmail:
      typeof obj.userEmail === 'string' && obj.userEmail.trim() ? obj.userEmail : activeObj.email,
    teamSlug:
      typeof obj.teamSlug === 'string' && obj.teamSlug.trim() ? obj.teamSlug : activeObj.teamSlug,
    linkedProject:
      typeof obj.linkedProject === 'string' && obj.linkedProject.trim()
        ? obj.linkedProject
        : activeObj.defaultProject,
    files: Array.isArray(obj.files) && obj.files.length > 0 ? obj.files.map(String) : base.files,
    envVars: Array.isArray(obj.envVars) ? obj.envVars : base.envVars,
    domains: Array.isArray(obj.domains) ? obj.domains : base.domains,
    deployments: Array.isArray(obj.deployments) ? obj.deployments : base.deployments,
    attackChallengeMode:
      typeof obj.attackChallengeMode === 'boolean'
        ? obj.attackChallengeMode
        : base.attackChallengeMode,
  };
}

function tokenizeArgs(input: string): string[] {
  const tokens: string[] = [];
  const regex = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(input)) !== null) {
    tokens.push(match[1] ?? match[2] ?? match[3]);
  }
  return tokens;
}

function getFlagValue(args: string[], flagName: string): string | undefined {
  const idx = args.indexOf(flagName);
  if (idx >= 0 && idx + 1 < args.length && !args[idx + 1].startsWith('-')) {
    return args[idx + 1];
  }
  const prefixed = args.find((a) => a.startsWith(`${flagName}=`));
  return prefixed ? prefixed.slice(flagName.length + 1) : undefined;
}

function hasFlag(args: string[], ...flags: string[]): boolean {
  return flags.some((f) => args.includes(f));
}

function cloneState(state: CliWorkspaceState): CliWorkspaceState {
  return {
    ...state,
    profiles: state.profiles.map((p) => ({ ...p })),
    files: [...state.files],
    envVars: state.envVars.map((e) => ({ ...e })),
    domains: state.domains.map((d) => ({ ...d })),
    deployments: state.deployments.map((d) => ({ ...d })),
  };
}

function shortHash(seed: string): string {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0).toString(16).slice(0, 6).padStart(6, '0');
}

export function getCliSuggestions(prefix: string): string[] {
  const trimmed = prefix.trimStart();
  if (!trimmed) return ['udr deploy --prod', 'udr inspect', 'udr env ls', 'udr logs'];
  const all = [
    ...CLI_COMMANDS.map((c) => c.name),
    'udr config ls',
    'udr config use staging',
    'udr config set-token',
    'udr deploy --prod',
    'udr env ls',
    'udr env pull .env.local',
    'udr logs --level error',
    'udr domains ls',
    'udr firewall status',
    'udr firewall attack-mode on',
    'udr add tool lookup_invoice',
    'help',
    'clear',
    'reset',
  ];
  return all.filter((c) => c.startsWith(trimmed) && c !== trimmed).slice(0, 6);
}

/**
 * Pure interactive CLI command simulator powering the CLI Reference terminal.
 */
export function executeCliCommand(
  rawInput: string,
  currentState: CliWorkspaceState,
): CliExecutionResult {
  const trimmed = rawInput.trim();
  const nextState = cloneState(currentState);
  if (!trimmed) {
    return { lines: [], nextState };
  }
  const tokens = tokenizeArgs(trimmed);
  const root = tokens[0];
  const displayTokens = [...tokens];
  if (displayTokens[0] === 'udr' && displayTokens[1] === 'config') {
    if (displayTokens[2] === 'set-token' && displayTokens[4]) {
      displayTokens[4] = maskToken(displayTokens[4]);
    }
    const tokIdx = displayTokens.indexOf('--token');
    if (tokIdx >= 0 && displayTokens[tokIdx + 1]) {
      displayTokens[tokIdx + 1] = maskToken(displayTokens[tokIdx + 1]);
    }
  }
  const cmdEcho: CliLine = { kind: 'cmd', text: `$ ${displayTokens.join(' ')}` };

  if (root === 'clear') {
    return { lines: [], nextState, clear: true };
  }

  if (root === 'reset') {
    const fresh = createInitialCliState();
    return {
      lines: [{ kind: 'success', text: 'CLI workspace state reset to defaults.' }],
      nextState: fresh,
      reset: true,
    };
  }

  if (root === 'help' || (root === 'udr' && (tokens.length === 1 || hasFlag(tokens, '--help', '-h')) && tokens.length <= 2)) {
    return {
      lines: [
        cmdEcho,
        { kind: 'out', text: `UDR CLI v${CLI_VERSION} — Manage agent workspaces, deploys, logs, and security` },
        { kind: 'muted', text: '' },
        { kind: 'out', text: 'Usage: udr <command> [options]' },
        { kind: 'muted', text: '' },
        ...CLI_COMMANDS.map((c) => ({
          kind: 'out' as const,
          text: `  ${c.id.padEnd(11, ' ')} ${c.summary.slice(0, 68)}${c.summary.length > 68 ? '…' : ''}`,
        })),
        { kind: 'muted', text: '' },
        { kind: 'muted', text: 'Tip: Try "udr deploy --prod", "udr env ls", "udr logs --level error", or "clear".' },
      ],
      nextState,
    };
  }

  if (root !== 'udr') {
    return {
      lines: [
        cmdEcho,
        { kind: 'err', text: `Unknown command "${root}". Prefix commands with "udr" or type "help".` },
      ],
      nextState,
    };
  }

  if (hasFlag(tokens, '--version', '-v') && tokens.length === 2) {
    return {
      lines: [cmdEcho, { kind: 'out', text: CLI_VERSION }],
      nextState,
    };
  }

  const rawSub =
    tokens[1] === 'list'
      ? 'ls'
      : tokens[1] === 'profile' || tokens[1] === 'profiles'
        ? 'config'
        : tokens[1];
  const args = tokens.slice(2);
  const asJson = hasFlag(args, '--json');

  // Show per-command help when user passes --help / -h
  if (hasFlag(args, '--help', '-h')) {
    const def = CLI_COMMANDS.find((c) => c.id === rawSub);
    if (def) {
      return {
        lines: [
          cmdEcho,
          { kind: 'out', text: `${def.name} — ${def.summary}` },
          { kind: 'muted', text: `Usage: ${def.usage}` },
          ...def.options.map((o) => ({
            kind: 'out' as const,
            text: `  ${(o.alias ? `${o.alias}, ` : '') + o.flag}`.padEnd(22, ' ') + o.description,
          })),
        ],
        nextState,
      };
    }
  }

  switch (rawSub) {
    case 'login': {
      const emailArg = args.find((a) => !a.startsWith('-')) || getFlagValue(args, '--email') || nextState.userEmail;
      nextState.userEmail = emailArg;
      if (asJson) {
        return {
          lines: [
            cmdEcho,
            {
              kind: 'out',
              text: JSON.stringify({ authenticated: true, email: nextState.userEmail, team: nextState.teamSlug }, null, 2),
            },
          ],
          nextState,
        };
      }
      return {
        lines: [
          cmdEcho,
          { kind: 'success', text: `Authenticated as ${nextState.userEmail} (team: ${nextState.teamSlug})` },
          { kind: 'muted', text: 'Credentials saved locally for this browser session.' },
        ],
        nextState,
      };
    }

    case 'whoami': {
      if (asJson) {
        return {
          lines: [
            cmdEcho,
            {
              kind: 'out',
              text: JSON.stringify(
                { email: nextState.userEmail, team: nextState.teamSlug, linkedProject: nextState.linkedProject },
                null,
                2,
              ),
            },
          ],
          nextState,
        };
      }
      return {
        lines: [
          cmdEcho,
          { kind: 'out', text: `${nextState.userEmail}  (team: ${nextState.teamSlug}, project: ${nextState.linkedProject})` },
        ],
        nextState,
      };
    }

    case 'init': {
      const dir = args.find((a) => !a.startsWith('-')) || 'my-agent';
      const template = getFlagValue(args, '--template') || 'default';
      return {
        lines: [
          cmdEcho,
          { kind: 'success', text: `Initialized "${dir}" using template "${template}".` },
          { kind: 'out', text: `  created ${dir}/agent/agent.ts` },
          { kind: 'out', text: `  created ${dir}/agent/instructions.md` },
          { kind: 'out', text: `  created ${dir}/.github/workflows/deploy.yml` },
          { kind: 'muted', text: `Next: cd ${dir} && udr dev` },
        ],
        nextState,
      };
    }

    case 'link': {
      const proj = getFlagValue(args, '--project') || args.find((a) => !a.startsWith('-')) || 'udr-docs';
      nextState.linkedProject = proj;
      const activeProf = nextState.profiles.find((p) => p.name === nextState.activeProfile);
      if (activeProf) {
        activeProf.defaultProject = proj;
        activeProf.updatedAt = new Date().toISOString().slice(0, 10);
      }
      return {
        lines: [
          cmdEcho,
          { kind: 'success', text: `Linked current directory to ${nextState.teamSlug}/${proj}.` },
        ],
        nextState,
      };
    }

    case 'config': {
      const sub = args[0] || 'ls';
      const targetProfileName = getFlagValue(args, '--profile') || nextState.activeProfile;
      const today = new Date().toISOString().slice(0, 10);

      if (sub === 'ls') {
        if (asJson) {
          return {
            lines: [
              cmdEcho,
              {
                kind: 'out',
                text: JSON.stringify(
                  { activeProfile: nextState.activeProfile, profiles: nextState.profiles },
                  null,
                  2,
                ),
              },
            ],
            nextState,
          };
        }
        return {
          lines: [
            cmdEcho,
            {
              kind: 'muted',
              text: '  ' + 'PROFILE'.padEnd(14, ' ') + 'TEAM'.padEnd(16, ' ') + 'TOKEN'.padEnd(20, ' ') + 'BASE URL',
            },
            ...nextState.profiles.map((p) => {
              const marker = p.name === nextState.activeProfile ? '* ' : '  ';
              return {
                kind: (p.name === nextState.activeProfile ? 'success' : 'out') as CliLine['kind'],
                text:
                  marker +
                  p.name.padEnd(14, ' ') +
                  p.teamSlug.padEnd(16, ' ') +
                  p.tokenMask.padEnd(20, ' ') +
                  p.baseUrl,
              };
            }),
          ],
          nextState,
        };
      }

      if (sub === 'use') {
        const name = (args[1] || '').trim();
        const found = nextState.profiles.find((p) => p.name === name);
        if (!found) {
          return {
            lines: [
              cmdEcho,
              {
                kind: 'err',
                text: `Profile "${name || '(missing)'}" not found. Run "udr config ls" to see available profiles.`,
              },
            ],
            nextState,
          };
        }
        nextState.activeProfile = found.name;
        nextState.userEmail = found.email;
        nextState.teamSlug = found.teamSlug;
        nextState.linkedProject = found.defaultProject;
        return {
          lines: [
            cmdEcho,
            { kind: 'success', text: `Switched active profile to "${found.name}".` },
            { kind: 'out', text: `  team: ${found.teamSlug} · project: ${found.defaultProject} · baseUrl: ${found.baseUrl}` },
          ],
          nextState,
        };
      }

      if (sub === 'add') {
        const rawName = (args[1] || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-');
        if (!rawName) {
          return {
            lines: [
              cmdEcho,
              { kind: 'err', text: 'Usage: udr config add <profile> [--team slug] [--base-url url] [--project name]' },
            ],
            nextState,
          };
        }
        const email = getFlagValue(args, '--email') || nextState.userEmail;
        const teamSlug = getFlagValue(args, '--team') || `${rawName}-team`;
        const baseUrl = getFlagValue(args, '--base-url') || 'https://api.vercel.com';
        const defaultProject = getFlagValue(args, '--project') || nextState.linkedProject;
        const rawTok = getFlagValue(args, '--token') || '';
        const existing = nextState.profiles.find((p) => p.name === rawName);
        if (existing) {
          existing.email = email;
          existing.teamSlug = teamSlug;
          existing.baseUrl = baseUrl;
          existing.defaultProject = defaultProject;
          if (rawTok) existing.tokenMask = maskToken(rawTok);
          existing.updatedAt = today;
        } else {
          nextState.profiles.push({
            name: rawName,
            email,
            teamSlug,
            baseUrl,
            defaultProject,
            tokenMask: maskToken(rawTok),
            updatedAt: today,
          });
        }
        return {
          lines: [
            cmdEcho,
            { kind: 'success', text: `${existing ? 'Updated' : 'Created'} profile "${rawName}".` },
            { kind: 'muted', text: `Run "udr config use ${rawName}" to activate it.` },
          ],
          nextState,
        };
      }

      if (sub === 'set-token') {
        const profileName = (args[1] || '').trim();
        const rawTok = (args[2] || '').trim();
        if (!profileName || !rawTok) {
          return {
            lines: [cmdEcho, { kind: 'err', text: 'Usage: udr config set-token <profile> <token>' }],
            nextState,
          };
        }
        const target = nextState.profiles.find((p) => p.name === profileName);
        if (!target) {
          return {
            lines: [cmdEcho, { kind: 'err', text: `Profile "${profileName}" not found.` }],
            nextState,
          };
        }
        target.tokenMask = maskToken(rawTok);
        target.updatedAt = today;
        return {
          lines: [
            cmdEcho,
            { kind: 'success', text: `Saved masked token for "${profileName}": ${target.tokenMask}` },
          ],
          nextState,
        };
      }

      if (sub === 'set') {
        const key = (args[1] || '').trim();
        const value = (args[2] || '').trim();
        const target = nextState.profiles.find((p) => p.name === targetProfileName);
        if (!target || !key || !value) {
          return {
            lines: [
              cmdEcho,
              { kind: 'err', text: 'Usage: udr config set <email|team|baseUrl|project> <value> [--profile name]' },
            ],
            nextState,
          };
        }
        if (key === 'email') target.email = value;
        else if (key === 'team' || key === 'teamSlug') target.teamSlug = value;
        else if (key === 'baseUrl' || key === 'base-url') target.baseUrl = value;
        else if (key === 'project' || key === 'defaultProject') target.defaultProject = value;
        else {
          return {
            lines: [cmdEcho, { kind: 'err', text: `Unknown config key "${key}". Use email, team, baseUrl, or project.` }],
            nextState,
          };
        }
        target.updatedAt = today;
        if (target.name === nextState.activeProfile) {
          nextState.userEmail = target.email;
          nextState.teamSlug = target.teamSlug;
          nextState.linkedProject = target.defaultProject;
        }
        return {
          lines: [cmdEcho, { kind: 'success', text: `Updated ${key} on profile "${target.name}".` }],
          nextState,
        };
      }

      if (sub === 'get') {
        const key = (args[1] || '').trim();
        const target = nextState.profiles.find((p) => p.name === targetProfileName);
        if (!target || !key) {
          return {
            lines: [cmdEcho, { kind: 'err', text: 'Usage: udr config get <email|team|baseUrl|project|token> [--profile name]' }],
            nextState,
          };
        }
        const map: Record<string, string> = {
          email: target.email,
          team: target.teamSlug,
          teamSlug: target.teamSlug,
          baseUrl: target.baseUrl,
          'base-url': target.baseUrl,
          project: target.defaultProject,
          defaultProject: target.defaultProject,
          token: target.tokenMask,
        };
        if (!(key in map)) {
          return {
            lines: [cmdEcho, { kind: 'err', text: `Unknown config key "${key}".` }],
            nextState,
          };
        }
        return {
          lines: [cmdEcho, { kind: 'out', text: map[key] }],
          nextState,
        };
      }

      if (sub === 'rm') {
        const name = (args[1] || '').trim();
        if (!name) {
          return {
            lines: [cmdEcho, { kind: 'err', text: 'Usage: udr config rm <profile>' }],
            nextState,
          };
        }
        if (nextState.profiles.length <= 1) {
          return {
            lines: [cmdEcho, { kind: 'err', text: 'Cannot remove the last remaining configuration profile.' }],
            nextState,
          };
        }
        const idx = nextState.profiles.findIndex((p) => p.name === name);
        if (idx === -1) {
          return {
            lines: [cmdEcho, { kind: 'err', text: `Profile "${name}" not found.` }],
            nextState,
          };
        }
        nextState.profiles.splice(idx, 1);
        if (nextState.activeProfile === name) {
          const fallback = nextState.profiles[0];
          nextState.activeProfile = fallback.name;
          nextState.userEmail = fallback.email;
          nextState.teamSlug = fallback.teamSlug;
          nextState.linkedProject = fallback.defaultProject;
        }
        return {
          lines: [
            cmdEcho,
            { kind: 'success', text: `Removed profile "${name}". Active profile: "${nextState.activeProfile}".` },
          ],
          nextState,
        };
      }

      return {
        lines: [
          cmdEcho,
          { kind: 'err', text: `Unknown config subcommand "${sub}". Use ls, use, add, set-token, set, get, or rm.` },
        ],
        nextState,
      };
    }

    case 'dev': {
      const port = getFlagValue(args, '--port') || getFlagValue(args, '-p') || '3000';
      return {
        lines: [
          cmdEcho,
          { kind: 'out', text: `Starting local runtime for ${nextState.linkedProject}…` },
          { kind: 'success', text: `Ready at http://localhost:${port}` },
          { kind: 'muted', text: `Watching ${nextState.files.length} workspace files. Press Ctrl+C to stop.` },
        ],
        nextState,
      };
    }

    case 'ls': {
      const target = args.find((a) => !a.startsWith('-')) || '';
      const filtered = nextState.files.filter((f) => !target || f.startsWith(target));
      if (asJson) {
        return {
          lines: [cmdEcho, { kind: 'out', text: JSON.stringify({ path: target || '/', files: filtered }, null, 2) }],
          nextState,
        };
      }
      if (filtered.length === 0) {
        return {
          lines: [cmdEcho, { kind: 'warn', text: `No files matched "${target}".` }],
          nextState,
        };
      }
      return {
        lines: [cmdEcho, ...filtered.map((f) => ({ kind: 'out' as const, text: f }))],
        nextState,
      };
    }

    case 'inspect': {
      const tools = nextState.files.filter((f) => f.includes('/tools/'));
      const skills = nextState.files.filter((f) => f.includes('/skills/'));
      const schedules = nextState.files.filter((f) => f.includes('/schedules/'));
      if (asJson) {
        return {
          lines: [
            cmdEcho,
            {
              kind: 'out',
              text: JSON.stringify(
                {
                  project: nextState.linkedProject,
                  toolsCount: tools.length,
                  skillsCount: skills.length,
                  schedulesCount: schedules.length,
                  attackChallengeMode: nextState.attackChallengeMode,
                },
                null,
                2,
              ),
            },
          ],
          nextState,
        };
      }
      return {
        lines: [
          cmdEcho,
          { kind: 'out', text: `Project:    ${nextState.linkedProject} (${nextState.teamSlug})` },
          { kind: 'out', text: `Tools:      ${tools.length} registered` },
          { kind: 'out', text: `Skills:     ${skills.length} loaded` },
          { kind: 'out', text: `Schedules:  ${schedules.length} active` },
          { kind: 'success', text: 'Graph valid · 0 errors, 0 warnings' },
        ],
        nextState,
      };
    }

    case 'add': {
      const kind = args[0];
      const name = args[1];
      if (!kind || !name || !['tool', 'skill', 'schedule'].includes(kind)) {
        return {
          lines: [
            cmdEcho,
            { kind: 'err', text: 'Usage: udr add <tool|skill|schedule> <name>' },
          ],
          nextState,
        };
      }
      const cleanName = name.replace(/[^a-zA-Z0-9_-]/g, '_');
      const filePath =
        kind === 'tool'
          ? `agent/tools/${cleanName}.ts`
          : kind === 'skill'
            ? `agent/skills/${cleanName}/SKILL.md`
            : `agent/schedules/${cleanName}.ts`;
      if (!nextState.files.includes(filePath)) {
        nextState.files.push(filePath);
        nextState.files.sort((a, b) => a.localeCompare(b));
      }
      return {
        lines: [
          cmdEcho,
          { kind: 'success', text: `Created ${filePath}` },
          { kind: 'muted', text: `Run "udr inspect" to verify the updated graph.` },
        ],
        nextState,
      };
    }

    case 'eval': {
      const report = {
        suite: getFlagValue(args, '--suite') || 'all',
        passed: 18,
        failed: 0,
        p95LatencyMs: 248,
      };
      if (asJson) {
        return {
          lines: [cmdEcho, { kind: 'out', text: JSON.stringify(report, null, 2) }],
          nextState,
        };
      }
      return {
        lines: [
          cmdEcho,
          { kind: 'out', text: 'Running evaluation suites (routing, tool-schemas, policy-guardrails)…' },
          { kind: 'success', text: `18/18 passed · p95 latency ${report.p95LatencyMs}ms` },
        ],
        nextState,
      };
    }

    case 'deploy': {
      const isProd = hasFlag(args, '--prod');
      const id = `dpl_${shortHash(nextState.linkedProject + Date.now() + (isProd ? 'p' : 'v'))}`;
      const url = isProd
        ? `https://${nextState.linkedProject}.acme.dev`
        : `https://${nextState.linkedProject}-${id.slice(-6)}.preview.acme.dev`;
      const createdAt = new Date().toISOString().slice(0, 16).replace('T', ' ');
      nextState.deployments.unshift({
        id,
        url,
        target: isProd ? 'production' : 'preview',
        createdAt,
        project: nextState.linkedProject,
      });
      if (asJson) {
        return {
          lines: [
            cmdEcho,
            { kind: 'out', text: JSON.stringify({ id, url, target: isProd ? 'production' : 'preview', state: 'READY' }, null, 2) },
          ],
          nextState,
        };
      }
      return {
        lines: [
          cmdEcho,
          { kind: 'out', text: `Building ${nextState.linkedProject} (${isProd ? 'production' : 'preview'})…` },
          { kind: 'out', text: 'Generated sitemap.xml and robots.txt' },
          { kind: 'success', text: `Ready: ${url}  (${id})` },
        ],
        nextState,
      };
    }

    case 'logs': {
      const level = (getFlagValue(args, '--level') || '').toLowerCase();
      const limitRaw = Number(getFlagValue(args, '--limit'));
      const limit = Number.isFinite(limitRaw) && limitRaw > 0 ? limitRaw : 10;
      const entries = [
        { level: 'info', path: '/api/search', status: 200, message: 'Served 8 results from edge index' },
        { level: 'info', path: '/docs/getting-started', status: 200, message: 'Rendered static bundle (HIT)' },
        { level: 'warning', path: '/v10/projects', status: 200, message: 'Deprecated param "from"; use cursor' },
        { level: 'error', path: '/api/webhooks/sync', status: 502, message: 'Upstream endpoint timed out (5000ms)' },
      ]
        .filter((e) => !level || e.level === level)
        .slice(0, limit);

      if (asJson) {
        return {
          lines: [cmdEcho, { kind: 'out', text: JSON.stringify({ logs: entries }, null, 2) }],
          nextState,
        };
      }
      if (entries.length === 0) {
        return {
          lines: [cmdEcho, { kind: 'warn', text: `No logs found for level "${level}".` }],
          nextState,
        };
      }
      return {
        lines: [
          cmdEcho,
          ...entries.map((e) => ({
            kind: (e.level === 'error' ? 'err' : e.level === 'warning' ? 'warn' : 'out') as CliLine['kind'],
            text: `[${e.level.toUpperCase().padEnd(7, ' ')}] ${e.status} ${e.path} — ${e.message}`,
          })),
        ],
        nextState,
      };
    }

    case 'env': {
      const sub = args[0] || 'ls';
      const target = getFlagValue(args, '--target') || 'production';
      if (sub === 'ls') {
        if (asJson) {
          return {
            lines: [cmdEcho, { kind: 'out', text: JSON.stringify({ env: nextState.envVars }, null, 2) }],
            nextState,
          };
        }
        return {
          lines: [
            cmdEcho,
            { kind: 'muted', text: `KEY`.padEnd(28, ' ') + `TARGET`.padEnd(14, ' ') + `UPDATED` },
            ...nextState.envVars.map((v) => ({
              kind: 'out' as const,
              text: `${v.key.padEnd(28, ' ')}${v.target.padEnd(14, ' ')}${v.updatedAt}`,
            })),
          ],
          nextState,
        };
      }
      if (sub === 'add') {
        const key = (args[1] || '').toUpperCase().replace(/[^A-Z0-9_]/g, '_');
        if (!key) {
          return {
            lines: [cmdEcho, { kind: 'err', text: 'Usage: udr env add <KEY> <VALUE> [--target production]' }],
            nextState,
          };
        }
        const updatedAt = new Date().toISOString().slice(0, 10);
        const existing = nextState.envVars.find((v) => v.key === key && v.target === target);
        if (existing) {
          existing.updatedAt = updatedAt;
        } else {
          nextState.envVars.unshift({ key, target, updatedAt });
        }
        return {
          lines: [cmdEcho, { kind: 'success', text: `Saved ${key} for ${target}.` }],
          nextState,
        };
      }
      if (sub === 'rm') {
        const key = (args[1] || '').toUpperCase();
        const before = nextState.envVars.length;
        nextState.envVars = nextState.envVars.filter((v) => v.key !== key);
        if (nextState.envVars.length === before) {
          return {
            lines: [cmdEcho, { kind: 'err', text: `Environment variable "${key}" not found.` }],
            nextState,
          };
        }
        return {
          lines: [cmdEcho, { kind: 'success', text: `Removed ${key}.` }],
          nextState,
        };
      }
      if (sub === 'pull') {
        const file = args[1] || '.env.local';
        return {
          lines: [
            cmdEcho,
            { kind: 'success', text: `Pulled ${nextState.envVars.length} encrypted keys into ${file}.` },
          ],
          nextState,
        };
      }
      return {
        lines: [cmdEcho, { kind: 'err', text: `Unknown env subcommand "${sub}". Use ls, add, pull, or rm.` }],
        nextState,
      };
    }

    case 'domains': {
      const sub = args[0] || 'ls';
      if (sub === 'add') {
        const domain = (args[1] || '').trim().toLowerCase();
        if (!domain || !domain.includes('.')) {
          return {
            lines: [cmdEcho, { kind: 'err', text: 'Usage: udr domains add <domain.tld>' }],
            nextState,
          };
        }
        if (!nextState.domains.some((d) => d.name === domain)) {
          nextState.domains.unshift({ name: domain, verified: true });
        }
        return {
          lines: [cmdEcho, { kind: 'success', text: `Attached ${domain} to ${nextState.linkedProject} (TLS ready).` }],
          nextState,
        };
      }
      if (asJson) {
        return {
          lines: [cmdEcho, { kind: 'out', text: JSON.stringify({ domains: nextState.domains }, null, 2) }],
          nextState,
        };
      }
      return {
        lines: [
          cmdEcho,
          ...nextState.domains.map((d) => ({
            kind: 'out' as const,
            text: `${d.name.padEnd(24, ' ')} ${d.verified ? 'verified' : 'pending'}`,
          })),
        ],
        nextState,
      };
    }

    case 'firewall': {
      const sub = args[0] || 'status';
      if (sub === 'attack-mode') {
        const mode = (args[1] || '').toLowerCase();
        if (mode !== 'on' && mode !== 'off') {
          return {
            lines: [cmdEcho, { kind: 'err', text: 'Usage: udr firewall attack-mode <on|off>' }],
            nextState,
          };
        }
        nextState.attackChallengeMode = mode === 'on';
        return {
          lines: [
            cmdEcho,
            {
              kind: 'success',
              text: `Attack Challenge Mode ${nextState.attackChallengeMode ? 'ENABLED' : 'DISABLED'} on ${nextState.linkedProject}.`,
            },
          ],
          nextState,
        };
      }
      if (asJson) {
        return {
          lines: [
            cmdEcho,
            {
              kind: 'out',
              text: JSON.stringify(
                {
                  project: nextState.linkedProject,
                  firewallEnabled: true,
                  attackChallengeMode: nextState.attackChallengeMode,
                  managedRules: { owasp: true, botFilter: true },
                },
                null,
                2,
              ),
            },
          ],
          nextState,
        };
      }
      return {
        lines: [
          cmdEcho,
          { kind: 'out', text: `Project:               ${nextState.linkedProject}` },
          { kind: 'out', text: 'Firewall:              enabled (OWASP + Bot Filter)' },
          {
            kind: nextState.attackChallengeMode ? 'warn' : 'success',
            text: `Attack Challenge Mode: ${nextState.attackChallengeMode ? 'ON' : 'OFF'}`,
          },
        ],
        nextState,
      };
    }

    default:
      return {
        lines: [
          cmdEcho,
          { kind: 'err', text: `Unknown command "udr ${rawSub}". Run "help" to list all CLI commands.` },
        ],
        nextState,
      };
  }
}
