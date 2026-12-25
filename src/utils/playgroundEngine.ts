export type TenantPlan = 'enterprise' | 'pro';

export interface VirtualFile {
  path: string;
  language: 'ts' | 'md' | 'json';
  content: string;
  role: 'config' | 'instructions' | 'tool' | 'skill' | 'schedule' | 'channel' | 'package';
  dynamic?: boolean;
}

export type VirtualFS = Record<string, VirtualFile>;

export interface CommandEntry {
  id: string;
  command: string;
  status: 'ok' | 'error' | 'info';
  lines: string[];
  clear?: boolean;
  reset?: boolean;
}

export interface CommandResult {
  fs: VirtualFS;
  entry: CommandEntry;
  clear?: boolean;
  reset?: boolean;
  createdPath?: string;
}

export function createInitialVirtualFS(): VirtualFS {
  return {
    'package.json': {
      path: 'package.json',
      language: 'json',
      role: 'package',
      content: `{
  "name": "my-udr-workspace",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "udr dev",
    "eval": "udr eval"
  },
  "dependencies": {
    "udr": "^1.27.0",
    "ai": "^4.3.0",
    "zod": "^3.24.0"
  }
}`,
    },
    'agent/agent.ts': {
      path: 'agent/agent.ts',
      language: 'ts',
      role: 'config',
      dynamic: true,
      content: `import { defineAgent, defineDynamic } from "udr";

export default defineDynamic((ctx) => {
  const tier = ctx.session.auth.current?.attributes.plan;

  return defineAgent({
    model:
      tier === "enterprise"
        ? "anthropic/claude-opus-4.5"
        : "openai/gpt-5-mini",
    maxSteps: tier === "enterprise" ? 40 : 16,
    defaultTools: true,
  });
});`,
    },
    'agent/instructions.md': {
      path: 'agent/instructions.md',
      language: 'md',
      role: 'instructions',
      content: `# Support Agent

Resolve billing, SSO, and deployment questions using verified account data.
- Cite ticket IDs or documentation sections before answering.
- Escalate urgent production outages to on-call engineering.`,
    },
    'agent/instructions/sla.ts': {
      path: 'agent/instructions/sla.ts',
      language: 'ts',
      role: 'instructions',
      dynamic: true,
      content: `import { defineDynamic, defineInstructions } from "udr/instructions";

export default defineDynamic((ctx) => {
  const plan = ctx.session.auth.current?.attributes.plan;

  return defineInstructions({
    content:
      plan === "enterprise"
        ? "Reply within 1-hour SLA. Escalate when stuck."
        : "Reply within one business day.",
  });
});`,
    },
    'agent/tools/lookup_order.ts': {
      path: 'agent/tools/lookup_order.ts',
      language: 'ts',
      role: 'tool',
      content: `import { defineTool } from "udr/tools";
import { z } from "zod";

export default defineTool({
  description: "Fetch order status and tracking details by order ID.",
  inputSchema: z.object({
    orderId: z.string().min(4),
  }),
  async execute({ orderId }) {
    return { orderId, status: "in_transit", etaDays: 2 };
  },
});`,
    },
    'agent/tools/page_on_call.ts': {
      path: 'agent/tools/page_on_call.ts',
      language: 'ts',
      role: 'tool',
      dynamic: true,
      content: `import { defineDynamic, defineTool } from "udr/tools";
import { z } from "zod";

export default defineDynamic((ctx) => {
  if (ctx.session.auth.current?.attributes.plan !== "enterprise") {
    return null;
  }

  return defineTool({
    description: "Page the primary on-call engineer for urgent incidents.",
    requiresApproval: true,
    inputSchema: z.object({
      severity: z.enum(["sev1", "sev2"]),
      summary: z.string().max(240),
    }),
    async execute({ severity, summary }) {
      return { paged: true, severity, summary };
    },
  });
});`,
    },
    'agent/skills/incident-triage/SKILL.md': {
      path: 'agent/skills/incident-triage/SKILL.md',
      language: 'md',
      role: 'skill',
      content: `---
name: incident-triage
description: Steps to diagnose latency regressions and draft updates.
---

# Incident Triage Checklist
- Confirm blast radius across regions and customer tiers.
- Gather the last three deployments before the spike.`,
    },
    'agent/schedules/health-check.ts': {
      path: 'agent/schedules/health-check.ts',
      language: 'ts',
      role: 'schedule',
      content: `import { defineSchedule } from "udr/schedules";

export default defineSchedule({
  cron: "0 */4 * * *",
  prompt: "Verify webhook delivery rate and flag retries above 1%.",
});`,
    },
  };
}

function tokenizeArgs(input: string): string[] {
  const args: string[] = [];
  const regex = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(input)) !== null) {
    args.push(match[1] ?? match[2] ?? match[3]);
  }
  return args;
}

function sanitizeIdentifier(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '_')
    .replace(/^_+|_+$/g, '');
}

function extractPlanFlag(args: string[], defaultPlan: TenantPlan): TenantPlan {
  const flagIdx = args.indexOf('--plan');
  if (flagIdx !== -1 && args[flagIdx + 1]) {
    const val = args[flagIdx + 1].toLowerCase();
    if (val === 'enterprise' || val === 'pro') return val;
  }
  const inline = args.find((a) => a.startsWith('--plan='));
  if (inline) {
    const val = inline.split('=')[1]?.toLowerCase();
    if (val === 'enterprise' || val === 'pro') return val;
  }
  return defaultPlan;
}

export interface ResolvedGraph {
  plan: TenantPlan;
  model: string;
  maxSteps: number;
  defaultTools: boolean;
  activeTools: string[];
  excludedTools: string[];
  skills: string[];
  schedules: string[];
  slaSummary: string;
}

export function resolveAgentGraph(fs: VirtualFS, plan: TenantPlan): ResolvedGraph {
  const agentFile = fs['agent/agent.ts']?.content || '';
  const hasDynamicModel = agentFile.includes('defineDynamic');
  const model = hasDynamicModel
    ? plan === 'enterprise'
      ? 'anthropic/claude-opus-4.5'
      : 'openai/gpt-5-mini'
    : 'anthropic/claude-sonnet-4.5';
  const maxSteps = hasDynamicModel ? (plan === 'enterprise' ? 40 : 16) : 24;
  const defaultTools = !agentFile.includes('defaultTools: false');

  const activeTools: string[] = [];
  const excludedTools: string[] = [];

  for (const file of Object.values(fs)) {
    if (file.role === 'tool') {
      const name = file.path.replace(/^agent\/tools\//, '').replace(/\.ts$/, '');
      const gatedToEnterprise =
        file.content.includes('!== "enterprise"') && file.content.includes('return null');
      if (gatedToEnterprise && plan !== 'enterprise') {
        excludedTools.push(name);
      } else {
        activeTools.push(name);
      }
    }
  }

  activeTools.sort();
  excludedTools.sort();

  const skills = Object.values(fs)
    .filter((f) => f.role === 'skill')
    .map((f) => f.path.replace(/^agent\/skills\//, '').replace(/\/SKILL\.md$/, ''))
    .sort();

  const schedules = Object.values(fs)
    .filter((f) => f.role === 'schedule')
    .map((f) => f.path.replace(/^agent\/schedules\//, '').replace(/\.ts$/, ''))
    .sort();

  const hasSla = Boolean(fs['agent/instructions/sla.ts']);
  const slaSummary = hasSla
    ? plan === 'enterprise'
      ? '1-hour SLA, escalate when stuck'
      : '1 business day reply SLA'
    : 'Base instructions only (agent/instructions.md)';

  return {
    plan,
    model,
    maxSteps,
    defaultTools,
    activeTools,
    excludedTools,
    skills,
    schedules,
    slaSummary,
  };
}

let seq = 0;
function nextId(): string {
  seq += 1;
  return `cmd-${seq}-${Date.now()}`;
}

export function executePlaygroundCommand(
  rawInput: string,
  currentFS: VirtualFS,
  activePlan: TenantPlan,
): CommandResult {
  const trimmed = rawInput.trim();
  const makeEntry = (
    status: CommandEntry['status'],
    lines: string[],
    extra: Partial<CommandEntry> = {},
  ): CommandEntry => ({
    id: nextId(),
    command: trimmed,
    status,
    lines,
    ...extra,
  });

  if (!trimmed) {
    return {
      fs: currentFS,
      entry: makeEntry('info', ['Type a command or click a preset. Try "help".']),
    };
  }

  const args = tokenizeArgs(trimmed);
  const first = args[0]?.toLowerCase();

  // Strip optional leading "npx"
  const cmdArgs = first === 'npx' ? args.slice(1) : args;
  const cmd = cmdArgs[0]?.toLowerCase();

  if (cmd === 'clear') {
    return { fs: currentFS, clear: true, entry: makeEntry('ok', []) };
  }

  if (cmd === 'reset') {
    const fresh = createInitialVirtualFS();
    return {
      fs: fresh,
      reset: true,
      entry: makeEntry('ok', ['Reset virtual filesystem to starter agent/ layout.']),
    };
  }

  if (cmd === 'help' || (cmd === 'udr' && (!cmdArgs[1] || cmdArgs[1] === '--help' || cmdArgs[1] === 'help'))) {
    return {
      fs: currentFS,
      entry: makeEntry('info', [
        'Available in-browser udr commands:',
        '  udr ls [path]                     List files & capability roles',
        '  udr cat <path>                    Print a virtual file',
        '  udr inspect [--plan enterprise|pro]  Resolve runtime capability graph',
        '  udr add tool <name>               Scaffold agent/tools/<name>.ts',
        '  udr add skill <name>              Scaffold agent/skills/<name>/SKILL.md',
        '  udr rm <path>                     Remove a file from agent/',
        '  udr run "<prompt>" [--plan ...]   Simulate a durable checkpointed turn',
        '  udr dev                           Show hot-reload discovery summary',
        '  udr eval                          Validate virtual agent project files',
        '  udr init <name>                   Scaffold a fresh project layout',
        '  clear | reset                     Clear terminal or reset virtual FS',
      ]),
    };
  }

  // Allow shorthand "ls" and "cat"
  const sub = cmd === 'udr' ? cmdArgs[1]?.toLowerCase() : cmd;
  const rest = cmd === 'udr' ? cmdArgs.slice(2) : cmdArgs.slice(1);

  if (sub === 'ls') {
    const prefix = (rest[0] || '').replace(/^\.\//, '').replace(/\/+$/, '');
    const files = Object.values(currentFS)
      .filter((f) => !prefix || f.path.startsWith(prefix))
      .sort((a, b) => a.path.localeCompare(b.path));

    if (files.length === 0) {
      return {
        fs: currentFS,
        entry: makeEntry('error', [`Error: no files matched "${prefix}".`]),
      };
    }

    const lines = files.map((f) => {
      const tag = f.dynamic ? `${f.role}, dynamic` : f.role;
      return `  ${f.path}  [${tag}]`;
    });
    return {
      fs: currentFS,
      entry: makeEntry('ok', [`${files.length} files discovered:`, ...lines]),
    };
  }

  if (sub === 'cat') {
    const target = (rest[0] || '').replace(/^\.\//, '');
    if (!target) {
      return {
        fs: currentFS,
        entry: makeEntry('error', ['Usage: udr cat <path>  (e.g. udr cat agent/instructions.md)']),
      };
    }
    const file = currentFS[target];
    if (!file) {
      return {
        fs: currentFS,
        entry: makeEntry('error', [`Error: file not found: "${target}". Run "udr ls" to see paths.`]),
      };
    }
    return {
      fs: currentFS,
      entry: makeEntry('ok', [`# ${file.path}`, ...file.content.split('\n')]),
    };
  }

  if (sub === 'inspect') {
    const plan = extractPlanFlag(rest, activePlan);
    const graph = resolveAgentGraph(currentFS, plan);
    return {
      fs: currentFS,
      entry: makeEntry('ok', [
        `Resolved agent graph for plan="${graph.plan}"`,
        `  model:         ${graph.model}`,
        `  maxSteps:      ${graph.maxSteps}`,
        `  defaultTools:  ${graph.defaultTools ? 'enabled' : 'disabled'}`,
        `  slaPolicy:     ${graph.slaSummary}`,
        `  activeTools:   ${graph.activeTools.length ? graph.activeTools.join(', ') : '(none)'}`,
        `  excludedTools: ${graph.excludedTools.length ? graph.excludedTools.join(', ') : '(none)'}`,
        `  skills:        ${graph.skills.length ? graph.skills.join(', ') : '(none)'}`,
        `  schedules:     ${graph.schedules.length ? graph.schedules.join(', ') : '(none)'}`,
      ]),
    };
  }

  if (sub === 'add') {
    const kind = rest[0]?.toLowerCase();
    const rawName = rest[1] || '';
    const safeName = sanitizeIdentifier(rawName);

    if (kind === 'tool' && safeName) {
      const path = `agent/tools/${safeName}.ts`;
      const content = `import { defineTool } from "udr/tools";
import { z } from "zod";

export default defineTool({
  description: "Execute ${safeName.replace(/_/g, ' ')} action with validated parameters.",
  inputSchema: z.object({
    query: z.string().min(1),
  }),
  async execute({ query }) {
    return { ok: true, tool: "${safeName}", query };
  },
});`;
      const nextFS: VirtualFS = {
        ...currentFS,
        [path]: { path, language: 'ts', role: 'tool', content },
      };
      return {
        fs: nextFS,
        createdPath: path,
        entry: makeEntry('ok', [
          `Created ${path}`,
          'Hot-reloaded capability graph. Run "udr inspect" or "udr run" to use it.',
        ]),
      };
    }

    if (kind === 'skill' && safeName) {
      const path = `agent/skills/${safeName}/SKILL.md`;
      const content = `---
name: ${safeName}
description: Reusable procedure for ${safeName.replace(/[-_]/g, ' ')}.
---

# ${safeName}
- Verify inputs and customer tier before taking action.
- Summarize outcome with clear citations.`;
      const nextFS: VirtualFS = {
        ...currentFS,
        [path]: { path, language: 'md', role: 'skill', content },
      };
      return {
        fs: nextFS,
        createdPath: path,
        entry: makeEntry('ok', [
          `Created ${path}`,
          'Skill indexed for lazy on-demand loading.',
        ]),
      };
    }

    return {
      fs: currentFS,
      entry: makeEntry('error', ['Usage: udr add tool <name>  OR  udr add skill <name>']),
    };
  }

  if (sub === 'rm') {
    const target = (rest[0] || '').replace(/^\.\//, '');
    if (!target || !currentFS[target]) {
      return {
        fs: currentFS,
        entry: makeEntry('error', [`Error: file not found: "${target || '(empty)'}".`]),
      };
    }
    if (target === 'package.json') {
      return {
        fs: currentFS,
        entry: makeEntry('error', ['Refused: package.json is required for the agent workspace.']),
      };
    }
    const nextFS = { ...currentFS };
    delete nextFS[target];
    return {
      fs: nextFS,
      entry: makeEntry('ok', [`Removed ${target}`, 'Updated capability graph.']),
    };
  }

  if (sub === 'run') {
    const plan = extractPlanFlag(rest, activePlan);
    const promptTokens = rest.filter((token, idx) => {
      if (token === '--plan' || token.startsWith('--plan=')) return false;
      if (idx > 0 && rest[idx - 1] === '--plan') return false;
      return true;
    });
    const prompt = promptTokens.join(' ').trim();
    if (!prompt) {
      return {
        fs: currentFS,
        entry: makeEntry('error', ['Usage: udr run "<prompt>" [--plan enterprise|pro]']),
      };
    }

    const graph = resolveAgentGraph(currentFS, plan);
    const promptLower = prompt.toLowerCase();

    const matchedTool =
      graph.activeTools.find((tool) =>
        promptLower.includes(tool.replace(/_/g, ' ')) || promptLower.includes(tool),
      ) || graph.activeTools[0];

    const instructionsPreview = (currentFS['agent/instructions.md']?.content || '')
      .split('\n')
      .find((line) => line.trim() && !line.startsWith('#')) || 'Base instructions applied.';

    const lines = [
      `Session initialized · plan=${graph.plan} · model=${graph.model}`,
      `  [step 1/3] Loaded instructions ("${instructionsPreview.slice(0, 56)}")`,
      `             SLA policy: ${graph.slaSummary}`,
    ];

    if (matchedTool) {
      lines.push(
        `  [step 2/3] Tool call -> ${matchedTool}({ query: "${prompt.slice(0, 38)}" }) [checkpointed]`,
      );
      if (matchedTool === 'page_on_call') {
        lines.push('             Note: requiresApproval=true (simulated auto-approve)');
      }
    } else {
      lines.push('  [step 2/3] No matching tools in agent/tools/ — answering directly');
    }

    if (graph.excludedTools.length > 0 && promptLower.includes('page')) {
      lines.push(
        `             Guard: ${graph.excludedTools.join(', ')} excluded for plan="${graph.plan}"`,
      );
    }

    lines.push(
      `  [step 3/3] Turn complete (${graph.activeTools.length} tools active, ${graph.skills.length} skills indexed)`,
      `  Result:    Simulated response ready for "${prompt}"`,
    );

    return { fs: currentFS, entry: makeEntry('ok', lines) };
  }

  if (sub === 'dev') {
    const graph = resolveAgentGraph(currentFS, activePlan);
    return {
      fs: currentFS,
      entry: makeEntry('ok', [
        'udr dev (simulated local watch mode)',
        `  Discovered ${Object.keys(currentFS).length} files in virtual workspace`,
        `  Active plan preview: ${graph.plan} (${graph.model})`,
        `  Tools ready: ${graph.activeTools.join(', ') || '(none)'}`,
        '  Tip: Edit any file in the left panel or run "udr add tool <name>" to hot-reload.',
      ]),
    };
  }

  if (sub === 'eval') {
    const checks: { ok: boolean; label: string }[] = [
      { ok: Boolean(currentFS['agent/agent.ts']), label: 'agent/agent.ts configuration present' },
      {
        ok: Boolean(currentFS['agent/instructions.md']?.content.trim()),
        label: 'agent/instructions.md non-empty',
      },
      {
        ok: Object.values(currentFS).some((f) => f.role === 'tool'),
        label: 'At least one typed tool in agent/tools/',
      },
      {
        ok: !Object.values(currentFS).some(
          (f) => f.role === 'tool' && !f.content.includes('inputSchema'),
        ),
        label: 'All tools declare Zod inputSchema',
      },
    ];
    const passed = checks.filter((c) => c.ok).length;
    return {
      fs: currentFS,
      entry: makeEntry(passed === checks.length ? 'ok' : 'error', [
        `Evaluation summary: ${passed}/${checks.length} checks passed`,
        ...checks.map((c) => `  [${c.ok ? 'PASS' : 'FAIL'}] ${c.label}`),
      ]),
    };
  }

  if (sub === 'init') {
    const projectName = sanitizeIdentifier(rest[0] || 'my-workspace') || 'my-workspace';
    const fresh = createInitialVirtualFS();
    fresh['package.json'] = {
      ...fresh['package.json'],
      content: fresh['package.json'].content.replace('my-udr-workspace', projectName),
    };
    return {
      fs: fresh,
      entry: makeEntry('ok', [
        `Scaffolded "${projectName}" with starter agent/ directory:`,
        '  package.json, agent/agent.ts, agent/instructions.md, tools/, skills/, schedules/',
        'Next: run "udr inspect" or "udr add tool lookup_invoice".',
      ]),
    };
  }

  return {
    fs: currentFS,
    entry: makeEntry('error', [
      `Unknown command: "${trimmed}".`,
      'Try "help" to see supported in-browser udr commands.',
    ]),
  };
}
