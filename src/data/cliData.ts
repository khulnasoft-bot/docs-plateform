export type CliCategoryId = 'setup' | 'local' | 'deploy' | 'security';

export interface CliOption {
  flag: string;
  alias?: string;
  type: string;
  defaultValue?: string;
  description: string;
}

export interface CliSubcommand {
  name: string;
  usage: string;
  description: string;
}

export interface CliExample {
  label: string;
  command: string;
  note?: string;
}

export interface CliCommand {
  id: string;
  name: string;
  category: CliCategoryId;
  usage: string;
  summary: string;
  aliases?: string[];
  subcommands?: CliSubcommand[];
  options: CliOption[];
  examples: CliExample[];
}

export interface CliCategory {
  id: CliCategoryId;
  name: string;
  description: string;
}

export interface CliInstallTab {
  id: 'npm' | 'pnpm' | 'bun' | 'npx';
  label: string;
  command: string;
}

export const CLI_INSTALL_TABS: CliInstallTab[] = [
  { id: 'npm', label: 'npm', command: 'npm i -g @udr/cli' },
  { id: 'pnpm', label: 'pnpm', command: 'pnpm add -g @udr/cli' },
  { id: 'bun', label: 'bun', command: 'bun add -g @udr/cli' },
  { id: 'npx', label: 'npx', command: 'npx @udr/cli@latest dev' },
];

export const CLI_GLOBAL_OPTIONS: CliOption[] = [
  { flag: '--help', alias: '-h', type: 'boolean', description: 'Output usage information for a command.' },
  { flag: '--version', alias: '-v', type: 'boolean', description: 'Print the installed CLI version number.' },
  { flag: '--cwd', type: 'path', defaultValue: '.', description: 'Run the command against a different project directory.' },
  { flag: '--token', type: 'string', description: 'Authenticate with an access token instead of the saved session.' },
  { flag: '--json', type: 'boolean', description: 'Format command output as machine-readable JSON for CI scripts.' },
  { flag: '--no-color', type: 'boolean', description: 'Disable ANSI color formatting in logs and tables.' },
];

export const CLI_CATEGORIES: CliCategory[] = [
  {
    id: 'setup',
    name: 'Setup & Auth',
    description: 'Authenticate your terminal, inspect active sessions, and link local repositories.',
  },
  {
    id: 'local',
    name: 'Local Development',
    description: 'Run the dev server, inspect agent graphs, scaffold tools, and run eval suites.',
  },
  {
    id: 'deploy',
    name: 'Deploy & Runtime',
    description: 'Ship preview or production builds, stream logs, and sync environment variables.',
  },
  {
    id: 'security',
    name: 'Domains & Security',
    description: 'Manage custom domains, DNS verification, and edge firewall protections.',
  },
];

export const CLI_COMMANDS: CliCommand[] = [
  {
    id: 'login',
    name: 'udr login',
    category: 'setup',
    usage: 'udr login [email] [options]',
    summary: 'Authenticate the CLI with your account or personal access token and persist credentials locally.',
    options: [
      { flag: '--email', type: 'string', description: 'Account email to start browser or OTP login.' },
      { flag: '--token', type: 'string', description: 'Non-interactive login using a scoped Bearer token.' },
      { flag: '--sso', type: 'string', description: 'Authenticate against a team SAML/SSO slug.' },
    ],
    examples: [
      { label: 'Interactive login', command: 'udr login' },
      { label: 'Login with email', command: 'udr login alex@acme.dev' },
      { label: 'Login in JSON mode', command: 'udr login alex@acme.dev --json' },
    ],
  },
  {
    id: 'whoami',
    name: 'udr whoami',
    category: 'setup',
    usage: 'udr whoami [options]',
    summary: 'Display the currently authenticated user, active team scope, and token status.',
    options: [
      { flag: '--json', type: 'boolean', description: 'Return identity payload as structured JSON.' },
    ],
    examples: [
      { label: 'Check active user', command: 'udr whoami' },
      { label: 'Export user info as JSON', command: 'udr whoami --json' },
    ],
  },
  {
    id: 'init',
    name: 'udr init',
    category: 'setup',
    usage: 'udr init [directory] [options]',
    summary: 'Scaffold a new filesystem-first UDR workspace with starter tools, skills, and GitHub Actions workflow.',
    options: [
      { flag: '--template', type: 'string', defaultValue: 'default', description: 'Starter template: default, support, or minimal.' },
      { flag: '--yes', alias: '-y', type: 'boolean', description: 'Skip prompts and accept recommended defaults.' },
    ],
    examples: [
      { label: 'Create a workspace', command: 'udr init support-agent' },
      { label: 'Non-interactive init', command: 'udr init billing-bot --template minimal --yes' },
    ],
  },
  {
    id: 'link',
    name: 'udr link',
    category: 'setup',
    usage: 'udr link [options]',
    summary: 'Link the current local directory to a remote project so deploys, logs, and env commands target it automatically.',
    options: [
      { flag: '--project', type: 'string', description: 'Remote project name or ID to link.' },
      { flag: '--yes', alias: '-y', type: 'boolean', description: 'Confirm linking without interactive prompts.' },
    ],
    examples: [
      { label: 'Link current repo', command: 'udr link --project udr-docs' },
      { label: 'Link silently in CI', command: 'udr link --project web-app --yes' },
    ],
  },
  {
    id: 'config',
    name: 'udr config',
    category: 'setup',
    usage: 'udr config <subcommand> [args] [options]',
    aliases: ['profile', 'profiles'],
    summary: 'Create, switch, inspect, and remove CLI configuration profiles and masked API credentials.',
    subcommands: [
      { name: 'ls', usage: 'udr config ls', description: 'List all saved configuration profiles and masked credentials.' },
      { name: 'use', usage: 'udr config use <profile>', description: 'Switch the active CLI profile and sync team/project scope.' },
      { name: 'add', usage: 'udr config add <profile>', description: 'Create a new profile with optional email, team, base URL, and project.' },
      { name: 'set-token', usage: 'udr config set-token <profile> <token>', description: 'Store or rotate a masked access token on a profile.' },
      { name: 'set', usage: 'udr config set <key> <value>', description: 'Update email, team, baseUrl, or project on the target profile.' },
      { name: 'get', usage: 'udr config get <key>', description: 'Print a configuration field from the active or specified profile.' },
      { name: 'rm', usage: 'udr config rm <profile>', description: 'Delete a saved configuration profile.' },
    ],
    options: [
      { flag: '--profile', type: 'string', description: 'Target a specific profile instead of the active one.' },
      { flag: '--email', type: 'string', description: 'Account email associated with the profile.' },
      { flag: '--team', type: 'string', description: 'Default team slug for scoped API and deploy commands.' },
      { flag: '--base-url', type: 'string', description: 'API base URL used by this profile.' },
      { flag: '--project', type: 'string', description: 'Default linked project name.' },
      { flag: '--json', type: 'boolean', description: 'Output profile data as machine-readable JSON.' },
    ],
    examples: [
      { label: 'List profiles', command: 'udr config ls' },
      { label: 'Switch to staging', command: 'udr config use staging' },
      { label: 'Add EU profile', command: 'udr config add prod-eu --team acme-eu --base-url https://eu.api.acme.dev --project udr-docs' },
      { label: 'Rotate profile token', command: 'udr config set-token staging udr_tok_98ab76cd54ef' },
      { label: 'Export profiles JSON', command: 'udr config ls --json' },
    ],
  },
  {
    id: 'dev',
    name: 'udr dev',
    category: 'local',
    usage: 'udr dev [options]',
    summary: 'Start the local hot-reloading runtime on port 3000 with live tool tracing and filesystem watch.',
    options: [
      { flag: '--port', alias: '-p', type: 'number', defaultValue: '3000', description: 'Local HTTP port to bind.' },
      { flag: '--host', type: 'string', defaultValue: 'localhost', description: 'Hostname or interface to listen on.' },
    ],
    examples: [
      { label: 'Start dev server', command: 'udr dev' },
      { label: 'Custom port', command: 'udr dev --port 4000' },
    ],
  },
  {
    id: 'ls',
    name: 'udr ls',
    category: 'local',
    usage: 'udr ls [path] [options]',
    aliases: ['list'],
    summary: 'List workspace files or deployed resources registered in the linked project.',
    options: [
      { flag: '--limit', type: 'number', defaultValue: '20', description: 'Maximum number of entries to print.' },
      { flag: '--json', type: 'boolean', description: 'Emit entries as a JSON array.' },
    ],
    examples: [
      { label: 'List workspace root', command: 'udr ls' },
      { label: 'List tools directory', command: 'udr ls agent/tools' },
      { label: 'Print JSON output', command: 'udr ls --json' },
    ],
  },
  {
    id: 'inspect',
    name: 'udr inspect',
    category: 'local',
    usage: 'udr inspect [options]',
    summary: 'Validate agent config, print the resolved tool/skill graph, and surface policy warnings before deployment.',
    options: [
      { flag: '--strict', type: 'boolean', description: 'Exit with code 1 if any warnings are detected.' },
      { flag: '--json', type: 'boolean', description: 'Print resolved graph metadata as JSON.' },
    ],
    examples: [
      { label: 'Inspect agent graph', command: 'udr inspect' },
      { label: 'Inspect as JSON', command: 'udr inspect --json' },
    ],
  },
  {
    id: 'add',
    name: 'udr add',
    category: 'local',
    usage: 'udr add <type> <name> [options]',
    summary: 'Generate a new typed tool, skill, channel, or schedule file directly inside your project directory.',
    subcommands: [
      { name: 'tool', usage: 'udr add tool <name>', description: 'Create a new typed action under agent/tools/.' },
      { name: 'skill', usage: 'udr add skill <name>', description: 'Create a reusable SKILL.md instruction module.' },
      { name: 'schedule', usage: 'udr add schedule <name>', description: 'Create a cron-based background schedule.' },
    ],
    options: [
      { flag: '--overwrite', type: 'boolean', description: 'Replace the file if one already exists at that path.' },
    ],
    examples: [
      { label: 'Scaffold a tool', command: 'udr add tool lookup_invoice' },
      { label: 'Scaffold a skill', command: 'udr add skill refund_policy' },
      { label: 'Scaffold a schedule', command: 'udr add schedule daily_digest' },
    ],
  },
  {
    id: 'eval',
    name: 'udr eval',
    category: 'local',
    usage: 'udr eval [suite] [options]',
    summary: 'Run deterministic evaluation suites covering routing accuracy, tool schemas, and latency budgets.',
    options: [
      { flag: '--suite', type: 'string', defaultValue: 'all', description: 'Filter to a single evaluation suite name.' },
      { flag: '--json', type: 'boolean', description: 'Output pass/fail metrics as JSON for CI checks.' },
    ],
    examples: [
      { label: 'Run all evals', command: 'udr eval' },
      { label: 'CI JSON report', command: 'udr eval --json' },
    ],
  },
  {
    id: 'deploy',
    name: 'udr deploy',
    category: 'deploy',
    usage: 'udr deploy [path] [options]',
    summary: 'Build and deploy the linked project to a preview URL or promote directly to production.',
    options: [
      { flag: '--prod', type: 'boolean', description: 'Deploy directly to the production target and update aliases.' },
      { flag: '--yes', alias: '-y', type: 'boolean', description: 'Skip confirmation prompts in automated pipelines.' },
      { flag: '--json', type: 'boolean', description: 'Print deployment URL and metadata as JSON.' },
    ],
    examples: [
      { label: 'Preview deploy', command: 'udr deploy' },
      { label: 'Production deploy', command: 'udr deploy --prod' },
      { label: 'CI production deploy', command: 'udr deploy --prod --yes --json' },
    ],
  },
  {
    id: 'logs',
    name: 'udr logs',
    category: 'deploy',
    usage: 'udr logs [deploymentId] [options]',
    summary: 'Inspect build events and runtime log streams filtered by level or entry limit.',
    options: [
      { flag: '--level', type: 'string', description: 'Filter runtime logs: info, warning, or error.' },
      { flag: '--limit', type: 'number', defaultValue: '10', description: 'Maximum log lines to display.' },
      { flag: '--json', type: 'boolean', description: 'Stream structured JSON log objects.' },
    ],
    examples: [
      { label: 'Recent logs', command: 'udr logs' },
      { label: 'Only error logs', command: 'udr logs --level error' },
      { label: 'Logs as JSON', command: 'udr logs --limit 5 --json' },
    ],
  },
  {
    id: 'env',
    name: 'udr env',
    category: 'deploy',
    usage: 'udr env <subcommand> [options]',
    summary: 'List, add, pull, or remove encrypted environment variables across preview and production targets.',
    subcommands: [
      { name: 'ls', usage: 'udr env ls', description: 'List configured environment variable keys and targets.' },
      { name: 'add', usage: 'udr env add <KEY> <VALUE>', description: 'Create or update an encrypted environment variable.' },
      { name: 'pull', usage: 'udr env pull [file]', description: 'Download variables into a local .env file.' },
      { name: 'rm', usage: 'udr env rm <KEY>', description: 'Remove an environment variable key.' },
    ],
    options: [
      { flag: '--target', type: 'string', defaultValue: 'production', description: 'Target environment: production, preview, or development.' },
      { flag: '--json', type: 'boolean', description: 'Print environment list as JSON.' },
    ],
    examples: [
      { label: 'List env vars', command: 'udr env ls' },
      { label: 'Add a secret key', command: 'udr env add API_TIMEOUT 5000' },
      { label: 'Pull to .env.local', command: 'udr env pull .env.local' },
      { label: 'Remove a key', command: 'udr env rm API_TIMEOUT' },
    ],
  },
  {
    id: 'domains',
    name: 'udr domains',
    category: 'security',
    usage: 'udr domains <subcommand> [domain]',
    summary: 'List attached custom domains, bind a new hostname to the linked project, or inspect TLS status.',
    subcommands: [
      { name: 'ls', usage: 'udr domains ls', description: 'List all domains attached to the active team.' },
      { name: 'add', usage: 'udr domains add <domain>', description: 'Attach a custom hostname to the linked project.' },
    ],
    options: [
      { flag: '--json', type: 'boolean', description: 'Return domain verification records as JSON.' },
    ],
    examples: [
      { label: 'List domains', command: 'udr domains ls' },
      { label: 'Add custom domain', command: 'udr domains add docs.acme.dev' },
    ],
  },
  {
    id: 'firewall',
    name: 'udr firewall',
    category: 'security',
    usage: 'udr firewall <status|attack-mode> [on|off]',
    summary: 'Inspect managed WAF protection rules and toggle Attack Challenge Mode from the command line.',
    subcommands: [
      { name: 'status', usage: 'udr firewall status', description: 'Show firewall state, managed rules, and active mode.' },
      { name: 'attack-mode', usage: 'udr firewall attack-mode <on|off>', description: 'Enable or disable Attack Challenge Mode immediately.' },
    ],
    options: [
      { flag: '--json', type: 'boolean', description: 'Output firewall policy JSON.' },
    ],
    examples: [
      { label: 'Inspect firewall', command: 'udr firewall status' },
      { label: 'Enable attack mode', command: 'udr firewall attack-mode on' },
      { label: 'Disable attack mode', command: 'udr firewall attack-mode off' },
    ],
  },
];

export function filterCliCommands(commands: CliCommand[], rawQuery: string): CliCommand[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return commands;
  return commands.filter(
    (cmd) =>
      cmd.id.toLowerCase().includes(query) ||
      cmd.name.toLowerCase().includes(query) ||
      cmd.summary.toLowerCase().includes(query) ||
      cmd.usage.toLowerCase().includes(query) ||
      cmd.category.toLowerCase().includes(query) ||
      (cmd.aliases?.some((a) => a.toLowerCase().includes(query)) ?? false),
  );
}
