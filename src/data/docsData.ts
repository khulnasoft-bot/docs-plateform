import { SearchableDocItem } from '../utils/docsUtils';

export interface DocTableBlock {
  type: 'table';
  headers: string[];
  rows: string[][];
}

export interface DocCodeBlock {
  type: 'code';
  filename?: string;
  language: string;
  code: string;
}

export interface DocTabsBlock {
  type: 'tabs';
  label: string;
  tabs: {
    id: string;
    label: string;
    description?: string;
    language: string;
    filename?: string;
    code: string;
    footnote?: string;
  }[];
}

export interface DocCalloutBlock {
  type: 'callout';
  title: string;
  body: string;
}

export interface DocParagraphBlock {
  type: 'paragraph';
  text: string;
}

export interface DocListBlock {
  type: 'list';
  items: { lead?: string; text: string }[];
}

export interface DocWorkflowWidgetBlock {
  type: 'workflow-widget';
}

export interface DocPlaygroundWidgetBlock {
  type: 'playground-widget';
}

export type DocContentBlock =
  | DocParagraphBlock
  | DocListBlock
  | DocCodeBlock
  | DocTabsBlock
  | DocTableBlock
  | DocCalloutBlock
  | DocWorkflowWidgetBlock
  | DocPlaygroundWidgetBlock;

export interface DocSection {
  id: string;
  heading: string;
  blocks: DocContentBlock[];
}

export interface DocPage {
  slug: string;
  title: string;
  group: string;
  description: string;
  keywords: string[];
  editPath: string;
  sections: DocSection[];
}

export interface SidebarGroup {
  label: string;
  items: {
    slug: string;
    title: string;
    children?: { slug: string; title: string }[];
  }[];
}

export const SIDEBAR_GROUPS: SidebarGroup[] = [
  {
    label: 'Introduction',
    items: [
      { slug: 'getting-started', title: 'Getting Started' },
      { slug: 'playground', title: 'API Playground' },
      { slug: 'use-cases', title: 'Use Cases' },
      { slug: 'concepts/project-structure', title: 'Project Structure' },
      { slug: 'concepts/execution-model', title: 'Execution Model' },
    ],
  },
  {
    label: 'Build',
    items: [
      { slug: 'agent-config', title: 'Agent Configuration' },
      { slug: 'instructions', title: 'Instructions' },
      { slug: 'tools', title: 'Tools' },
      { slug: 'skills', title: 'Skills' },
      { slug: 'channels', title: 'Channels' },
      { slug: 'connections', title: 'Connections' },
      { slug: 'memory', title: 'Memory & Notes' },
      { slug: 'subagents', title: 'Subagents' },
      { slug: 'schedules', title: 'Schedules' },
      { slug: 'guides/dynamic-capabilities', title: 'Dynamic Capabilities' },
      { slug: 'design-system', title: 'DESIGN.md Spec' },
    ],
  },
  {
    label: 'Operate',
    items: [
      { slug: 'guides/sandbox', title: 'Sandboxed Execution' },
      { slug: 'guides/auth-and-security', title: 'Auth & Security' },
      { slug: 'evals', title: 'Evaluations' },
    ],
  },
  {
    label: 'Deploy',
    items: [
      { slug: 'deploy/github-pages', title: 'GitHub Pages CI/CD' },
      { slug: 'deploy/self-hosting', title: 'Self-Hosting' },
    ],
  },
];

export const DOC_PAGES: Record<string, DocPage> = {
  'getting-started': {
    slug: 'getting-started',
    title: 'Getting Started',
    group: 'Introduction',
    description:
      'Scaffold a filesystem-first UDR (Unified Document Representation) agent project, run it locally with the terminal UI, and understand the core folder layout.',
    keywords: ['init', 'install', 'cli', 'quickstart', 'node', 'npm', 'pnpm', 'setup'],
    editPath: 'docs/getting-started.mdx',
    sections: [
      {
        id: 'prerequisites',
        heading: 'Prerequisites',
        blocks: [
          {
            type: 'list',
            items: [
              { text: 'Node.js 24 or newer (includes npm). For building this static docs clone, Node 20 or 22 works out of the box.' },
              { text: 'Access to a model provider through an AI Gateway, OpenAI, or Anthropic credential configured in your environment.' },
              { text: 'A GitHub repository with Pages enabled if you want automated deployment via GitHub Actions.' },
            ],
          },
          {
            type: 'callout',
            title: 'Static docs design note',
            body: 'This interactive documentation portal mirrors the visual rhythm, 3-column reading flow, and filesystem-first Unified Document Representation (UDR) mental model of udr.dev using hash routing so it runs natively on GitHub Pages subpaths.',
          },
        ],
      },
      {
        id: 'create-a-project',
        heading: 'Create a project',
        blocks: [
          {
            type: 'tabs',
            label: 'Project setup',
            tabs: [
              {
                id: 'new',
                label: 'New project',
                description:
                  'Run udr init as your first step to generate package.json, tsconfig.json, and starter agent/ files:',
                language: 'bash',
                code: 'npx @udr/cli@latest init my-workspace',
                footnote:
                  'Pass --non-interactive (-n) inside CI scripts or automation to exit cleanly without opening the interactive terminal UI.',
              },
              {
                id: 'existing',
                label: 'Existing project',
                description:
                  'Install udr alongside the AI SDK and Zod inside an existing TypeScript repository:',
                language: 'bash',
                code: 'npm install udr@latest ai zod\nmkdir -p agent\necho "You are a helpful engineering assistant." > agent/instructions.md',
                footnote:
                  'UDR discovers agent/instructions.md, tools/, skills/, and channels/ automatically based on file path conventions.',
              },
              {
                id: 'pnpm',
                label: 'pnpm',
                description:
                  'Prefer pnpm for faster installs across monorepos and workspace packages:',
                language: 'bash',
                code: 'pnpm dlx @udr/cli@latest init my-workspace\ncd my-workspace\npnpm udr dev',
              },
            ],
          },
        ],
      },
      {
        id: 'run-the-agent',
        heading: 'Run the agent',
        blocks: [
          {
            type: 'paragraph',
            text: 'Start the local development runtime from your project root to launch the terminal UI and watch file changes in real time:',
          },
          {
            type: 'code',
            language: 'bash',
            code: 'npx udr dev',
          },
          {
            type: 'paragraph',
            text: 'Every time you edit instructions.md, add a TypeScript tool, or refine a subagent definition, UDR hot-reloads the capability graph without wiping your active session checkpoints.',
          },
        ],
      },
      {
        id: 'organize-your-project',
        heading: 'Organize your project',
        blocks: [
          {
            type: 'code',
            filename: 'project tree',
            language: 'md',
            code: `my-agent/
├── agent/
│   ├── agent.ts            # Model, harness defaults, and runtime policy
│   ├── instructions.md     # Primary system instructions
│   ├── tools/              # Typed executable tools (Zod schemas)
│   ├── skills/             # Reusable procedural Markdown guides
│   ├── channels/           # Slack, Discord, GitHub, Web Chat adapters
│   ├── connections/        # MCP servers and OpenAPI endpoints
│   ├── subagents/          # Focused child agents with scoped tools
│   └── schedules/          # Cron and event-driven background tasks
├── package.json
└── tsconfig.json`,
          },
        ],
      },
      {
        id: 'try-in-browser',
        heading: 'Try commands in the browser',
        blocks: [
          {
            type: 'paragraph',
            text: 'Test udr filesystem commands against a live in-memory agent/ workspace. Scaffold tools, switch between Enterprise and Pro tenants, inspect resolved capabilities, or click any file on the left to edit it live.',
          },
          {
            type: 'playground-widget',
          },
        ],
      },
      {
        id: 'next-steps',
        heading: 'Next steps',
        blocks: [
          {
            type: 'table',
            headers: ['Goal', 'Recommended section'],
            rows: [
              ['Configure models and disable default tools', 'Agent Configuration'],
              ['Expose typed functions to the model', 'Tools'],
              ['Vary instructions or tools per tenant', 'Dynamic Capabilities'],
              ['Publish this docs site automatically to gh-pages', 'GitHub Pages CI/CD'],
            ],
          },
        ],
      },
    ],
  },

  playground: {
    slug: 'playground',
    title: 'API Playground',
    group: 'Introduction',
    description:
      'Run live udr filesystem agent commands directly in your browser. Inspect dynamic capability resolution, scaffold tools and skills, edit files inline, and simulate durable turns with zero setup.',
    keywords: ['playground', 'cli', 'terminal', 'sandbox', 'commands', 'inspect', 'add tool', 'run', 'eval'],
    editPath: 'docs/playground.mdx',
    sections: [
      {
        id: 'interactive-sandbox',
        heading: 'Interactive workspace',
        blocks: [
          {
            type: 'paragraph',
            text: 'Everything runs client-side in an isolated virtual filesystem, so every command works offline and on GitHub Pages. Changes you make in the file editor or via CLI commands immediately affect udr inspect, udr eval, and udr run.',
          },
          {
            type: 'playground-widget',
          },
        ],
      },
      {
        id: 'command-reference',
        heading: 'Supported commands',
        blocks: [
          {
            type: 'table',
            headers: ['Command', 'Description'],
            rows: [
              ['udr ls [path]', 'List files and their discovered capability role (tool, skill, config, dynamic).'],
              ['udr cat <path>', 'Print the contents of any file in the virtual workspace.'],
              ['udr inspect [--plan enterprise|pro]', 'Resolve active model, SLA policy, and dynamic tool inclusion.'],
              ['udr add tool <name>', 'Create a typed Zod tool file inside agent/tools/<name>.ts.'],
              ['udr add skill <name>', 'Create a Markdown skill guide inside agent/skills/<name>/SKILL.md.'],
              ['udr rm <path>', 'Remove a file from the workspace and update the capability graph.'],
              ['udr run "<prompt>" [--plan ...]', 'Simulate a checkpointed multi-step turn against active tools.'],
              ['udr eval', 'Validate config, instructions, and Zod tool schemas across the workspace.'],
              ['clear / reset', 'Clear terminal output or restore the starter agent/ directory.'],
            ],
          },
        ],
      },
    ],
  },

  'use-cases': {
    slug: 'use-cases',
    title: 'Use Cases',
    group: 'Introduction',
    description:
      'Production patterns teams build with filesystem-first agents: company brains, software factories, and multi-tenant product copilots.',
    keywords: ['examples', 'company brain', 'software factory', 'slack', 'support', 'copilot'],
    editPath: 'docs/use-cases.mdx',
    sections: [
      {
        id: 'company-brain',
        heading: 'Company brain',
        blocks: [
          {
            type: 'paragraph',
            text: 'Connect Slack, Notion, Linear, and GitHub through scoped read connections. Team members ask questions in natural threads and receive answers backed by exact message and document citations.',
          },
          {
            type: 'list',
            items: [
              { lead: 'Evidence-first replies', text: 'Quotes source threads and notes when evidence is missing rather than guessing.' },
              { lead: 'Scoped memory', text: 'Keeps private preferences per user and shared project context per channel.' },
              { lead: 'Scheduled digests', text: 'Runs Monday morning summaries without keeping a long-lived worker awake.' },
            ],
          },
        ],
      },
      {
        id: 'software-factory',
        heading: 'Software factory',
        blocks: [
          {
            type: 'paragraph',
            text: 'Pair a Coder subagent with a Security Reviewer subagent. When an issue lands, the Coder reproduces the bug in an isolated sandbox, pushes a pull request, and requests a structured audit before merging.',
          },
          {
            type: 'code',
            filename: 'agent/subagents/reviewer/agent.ts',
            language: 'ts',
            code: `import { defineAgent } from "udr";

export default defineAgent({
  model: "anthropic/claude-opus-4.5",
  maxSteps: 18,
  defaultTools: false,
});`,
          },
        ],
      },
      {
        id: 'agentic-apps',
        heading: 'Customer-facing agentic apps',
        blocks: [
          {
            type: 'paragraph',
            text: 'Embed an agent directly inside your web application so every customer plan receives tailored SLAs, allowed integrations, and model routing while keeping credentials strictly server-side.',
          },
        ],
      },
    ],
  },

  'concepts/project-structure': {
    slug: 'concepts/project-structure',
    title: 'Project Structure',
    group: 'Introduction',
    description: 'How UDR maps files and folders inside agent/ into runtime capabilities with zero boilerplate wiring.',
    keywords: ['filesystem', 'folders', 'structure', 'conventions', 'discovery'],
    editPath: 'docs/concepts/project-structure.mdx',
    sections: [
      {
        id: 'convention-over-wiring',
        heading: 'Convention over wiring',
        blocks: [
          {
            type: 'paragraph',
            text: 'A UDR workspace is a plain directory. Rather than maintaining a central registry array of tools, prompts, and adapters, each file path determines how the runtime loads, type-checks, and hot-reloads that capability.',
          },
          {
            type: 'table',
            headers: ['Path', 'Role', 'Dynamic support'],
            rows: [
              ['agent/agent.ts', 'Model selection, defaultTools flag, runtime limits', 'Yes (defineDynamic)'],
              ['agent/instructions.md', 'Base system prompt loaded on every turn', 'Static Markdown'],
              ['agent/instructions/*.ts', 'Conditional prompt segments resolved per session', 'Yes'],
              ['agent/tools/*.ts', 'Callable TypeScript functions with Zod schemas', 'Yes'],
              ['agent/skills/*/SKILL.md', 'On-demand procedural guides loaded when relevant', 'Yes'],
              ['agent/connections/*.ts', 'MCP servers and authenticated OpenAPI specs', 'Yes'],
              ['agent/channels/*.ts', 'Messaging surface adapters (Slack, Discord, Web)', 'Config per channel'],
              ['agent/subagents/*/', 'Isolated child agents with their own tools and model', 'Yes'],
            ],
          },
        ],
      },
      {
        id: 'static-vs-dynamic',
        heading: 'Static vs dynamic files',
        blocks: [
          {
            type: 'paragraph',
            text: 'Start with plain Markdown and static exports. When a file needs to change based on the authenticated user, tenant tier, or channel metadata, wrap its default export in defineDynamic((ctx) => ...).',
          },
        ],
      },
    ],
  },

  'concepts/execution-model': {
    slug: 'concepts/execution-model',
    title: 'Execution Model',
    group: 'Introduction',
    description: 'Understand sessions, turns, checkpointed steps, and how durable agents survive crashes and long waits.',
    keywords: ['durable', 'checkpoint', 'workflow', 'session', 'resume', 'park'],
    editPath: 'docs/concepts/execution-model.mdx',
    sections: [
      {
        id: 'durable-lifecycle',
        heading: 'Durable lifecycle',
        blocks: [
          {
            type: 'paragraph',
            text: 'Every interaction is persisted as a durable session composed of turns and atomic steps. Tool calls, model responses, and human approval waits are checkpointed so work can pause for hours or days without holding compute memory.',
          },
          {
            type: 'list',
            items: [
              { lead: 'Session', text: 'A long-lived conversation or task identity tied to a channel thread or API caller.' },
              { lead: 'Turn', text: 'One inbound message, webhook event, or scheduled trigger handled to completion.' },
              { lead: 'Step', text: 'A single checkpointed unit of work—such as a model call, tool invocation, or sandbox command.' },
            ],
          },
        ],
      },
      {
        id: 'crash-recovery',
        heading: 'Crash recovery & replay',
        blocks: [
          {
            type: 'paragraph',
            text: 'If a process restarts mid-turn, UDR replays recorded step outputs from workflow storage and resumes directly at the first incomplete step without duplicating already-committed side effects.',
          },
        ],
      },
    ],
  },

  'agent-config': {
    slug: 'agent-config',
    title: 'Agent Configuration',
    group: 'Build',
    description: 'Customize model selection, default harness tools, step budgets, and approval policies in agent/agent.ts.',
    keywords: ['defineAgent', 'model', 'defaultTools', 'maxSteps', 'config'],
    editPath: 'docs/agent-config.mdx',
    sections: [
      {
        id: 'basic-config',
        heading: 'Basic configuration',
        blocks: [
          {
            type: 'code',
            filename: 'agent/agent.ts',
            language: 'ts',
            code: `import { defineAgent } from "udr";

export default defineAgent({
  model: "anthropic/claude-sonnet-4.5",
  maxSteps: 24,
  defaultTools: true,
});`,
          },
          {
            type: 'paragraph',
            text: 'Set defaultTools: false when building tightly locked-down product agents that should only access explicitly declared tools inside agent/tools/.',
          },
        ],
      },
      {
        id: 'dynamic-model-routing',
        heading: 'Per-tenant model routing',
        blocks: [
          {
            type: 'code',
            filename: 'agent/agent.ts',
            language: 'ts',
            code: `import { defineAgent, defineDynamic } from "udr";

export default defineDynamic((ctx) => {
  const tier = ctx.session.auth.current?.attributes.plan;

  return defineAgent({
    model:
      tier === "enterprise"
        ? "anthropic/claude-opus-4.5"
        : "openai/gpt-5-mini",
    maxSteps: tier === "enterprise" ? 40 : 16,
  });
});`,
          },
        ],
      },
    ],
  },

  instructions: {
    slug: 'instructions',
    title: 'Instructions',
    group: 'Build',
    description: 'Author clear baseline prompts in Markdown and compose tenant-specific rules using TypeScript modules.',
    keywords: ['prompt', 'instructions.md', 'system prompt', 'sla'],
    editPath: 'docs/instructions.mdx',
    sections: [
      {
        id: 'static-instructions',
        heading: 'Static Markdown instructions',
        blocks: [
          {
            type: 'code',
            filename: 'agent/instructions.md',
            language: 'md',
            code: `# Support Agent

You resolve billing and integration questions using verified account data.
- Cite ticket numbers or documentation pages when answering.
- Escalate refund requests above $500 to an on-call engineer.
- Never disclose internal API credentials or raw stack traces.`,
          },
        ],
      },
      {
        id: 'conditional-instructions',
        heading: 'Dynamic SLA instructions',
        blocks: [
          {
            type: 'code',
            filename: 'agent/instructions/sla.ts',
            language: 'ts',
            code: `import { defineDynamic, defineInstructions } from "udr/instructions";

export default defineDynamic((ctx) => {
  const plan = ctx.session.auth.current?.attributes.plan;

  return defineInstructions({
    content:
      plan === "enterprise"
        ? "Reply within the 1-hour SLA. Escalate anything you can't resolve."
        : "Reply within one business day with links to relevant docs.",
  });
});`,
          },
        ],
      },
    ],
  },

  tools: {
    slug: 'tools',
    title: 'Tools',
    group: 'Build',
    description: 'Define type-safe executable functions with Zod schemas and optional human-in-the-loop approval gates.',
    keywords: ['defineTool', 'zod', 'approval', 'functions', 'execute'],
    editPath: 'docs/tools.mdx',
    sections: [
      {
        id: 'defining-a-tool',
        heading: 'Defining a tool',
        blocks: [
          {
            type: 'paragraph',
            text: 'Each file inside agent/tools/ exports a single tool definition. Input arguments are validated at runtime with Zod before execute runs.',
          },
          {
            type: 'code',
            filename: 'agent/tools/lookup_order.ts',
            language: 'ts',
            code: `import { defineTool } from "udr/tools";
import { z } from "zod";

export default defineTool({
  description: "Fetch order status and shipping tracking details by ID.",
  inputSchema: z.object({
    orderId: z.string().min(4),
  }),
  async execute({ orderId }) {
    const res = await fetch(\`https://api.example.com/orders/\${orderId}\`);
    if (!res.ok) throw new Error(\`Order \${orderId} not found\`);
    return res.json();
  },
});`,
          },
        ],
      },
      {
        id: 'approval-gates',
        heading: 'Human-in-the-loop approval gates',
        blocks: [
          {
            type: 'paragraph',
            text: 'Mark sensitive mutations with requiresApproval so the durable workflow parks cleanly until a human approves or rejects the proposed parameters.',
          },
          {
            type: 'code',
            filename: 'agent/tools/page_on_call.ts',
            language: 'ts',
            code: `import { defineDynamic, defineTool } from "udr/tools";
import { z } from "zod";

export default defineDynamic((ctx) => {
  if (ctx.session.auth.current?.attributes.plan !== "enterprise") {
    return null; // Tool is omitted for non-enterprise sessions
  }

  return defineTool({
    description: "Page the primary on-call engineer for urgent outages.",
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
        ],
      },
    ],
  },

  skills: {
    slug: 'skills',
    title: 'Skills',
    group: 'Build',
    description: 'Package reusable procedures and domain checklists as Markdown files loaded on demand.',
    keywords: ['SKILL.md', 'procedures', 'reuse', 'context window'],
    editPath: 'docs/skills.mdx',
    sections: [
      {
        id: 'skill-layout',
        heading: 'Skill layout',
        blocks: [
          {
            type: 'paragraph',
            text: 'Skills prevent bloated system prompts. Only each skill title and summary appear initially; the full instructions load when the model needs that procedure.',
          },
          {
            type: 'code',
            filename: 'agent/skills/incident-triage/SKILL.md',
            language: 'md',
            code: `---
name: incident-triage
description: Steps to diagnose production latency regressions and post updates.
---

# Incident Triage Checklist
- Confirm blast radius across regions and customer tiers.
- Gather the last three deployments before the spike began.
- Draft a concise status update every 20 minutes until mitigated.`,
          },
        ],
      },
    ],
  },

  channels: {
    slug: 'channels',
    title: 'Channels',
    group: 'Build',
    description: 'Surface the same agent across Slack, Discord, GitHub, Microsoft Teams, Email, and Web Chat.',
    keywords: ['slack', 'discord', 'teams', 'whatsapp', 'github', 'web chat'],
    editPath: 'docs/channels.mdx',
    sections: [
      {
        id: 'supported-surfaces',
        heading: 'Supported surfaces',
        blocks: [
          {
            type: 'paragraph',
            text: 'Channels translate platform webhooks into normalized UDR turns and render replies, threads, reactions, and approval buttons natively on each platform.',
          },
          {
            type: 'code',
            filename: 'agent/channels/slack.ts',
            language: 'ts',
            code: `import { defineChannel } from "udr/channels";

export default defineChannel({
  provider: "slack",
  signingSecret: process.env.SLACK_SIGNING_SECRET,
  botToken: process.env.SLACK_BOT_TOKEN,
  replyInThread: true,
});`,
          },
        ],
      },
    ],
  },

  connections: {
    slug: 'connections',
    title: 'Connections',
    group: 'Build',
    description: 'Connect external services over Model Context Protocol (MCP) or OpenAPI specifications.',
    keywords: ['mcp', 'openapi', 'oauth', 'linear', 'notion', 'github'],
    editPath: 'docs/connections.mdx',
    sections: [
      {
        id: 'mcp-servers',
        heading: 'MCP connections',
        blocks: [
          {
            type: 'code',
            filename: 'agent/connections/notion.ts',
            language: 'ts',
            code: `import { defineConnection } from "udr/connections";

export default defineConnection({
  type: "mcp",
  url: "https://mcp.notion.com/sse",
  auth: {
    kind: "bearer",
    token: process.env.NOTION_MCP_TOKEN,
  },
});`,
          },
        ],
      },
    ],
  },

  memory: {
    slug: 'memory',
    title: 'Memory & Notes',
    group: 'Build',
    description: 'Persist structured notes scoped to a user, channel, or tenant across separate sessions.',
    keywords: ['memory', 'notes', 'persistence', 'context'],
    editPath: 'docs/memory.mdx',
    sections: [
      {
        id: 'scopes',
        heading: 'Memory scopes',
        blocks: [
          {
            type: 'table',
            headers: ['Scope', 'Visibility', 'Typical use'],
            rows: [
              ['session', 'Single thread or task', 'Intermediate findings and scratchpad notes'],
              ['user', 'Private across sessions', 'Formatting preferences and timezone'],
              ['workspace', 'Shared across team', 'Release cadence, owners, and runbook links'],
            ],
          },
        ],
      },
    ],
  },

  subagents: {
    slug: 'subagents',
    title: 'Subagents',
    group: 'Build',
    description: 'Delegate specialized tasks to child agents with isolated instructions, tools, and step limits.',
    keywords: ['subagents', 'delegation', 'orchestration', 'multi-agent'],
    editPath: 'docs/subagents.mdx',
    sections: [
      {
        id: 'delegation',
        heading: 'Delegating to subagents',
        blocks: [
          {
            type: 'paragraph',
            text: 'Subagents live in subdirectories under agent/subagents/. Because they inherit the same filesystem layout, you can give a reviewer subagent read-only tools while the coder subagent writes patches inside a sandbox.',
          },
        ],
      },
    ],
  },

  schedules: {
    slug: 'schedules',
    title: 'Schedules',
    group: 'Build',
    description: 'Run recurring cron jobs and one-shot delayed follow-ups without managing separate queue servers.',
    keywords: ['cron', 'schedules', 'timers', 'background'],
    editPath: 'docs/schedules.mdx',
    sections: [
      {
        id: 'cron-schedule',
        heading: 'Defining a cron schedule',
        blocks: [
          {
            type: 'code',
            filename: 'agent/schedules/weekly-digest.ts',
            language: 'ts',
            code: `import { defineSchedule } from "udr/schedules";

export default defineSchedule({
  cron: "0 9 * * 1",
  timezone: "UTC",
  prompt: "Summarize merged pull requests from the past 7 days.",
  targetChannel: "engineering",
});`,
          },
        ],
      },
    ],
  },

  'guides/dynamic-capabilities': {
    slug: 'guides/dynamic-capabilities',
    title: 'Dynamic Capabilities',
    group: 'Build',
    description: 'Resolve instructions, tools, skills, subagents, connections, and models per session at runtime.',
    keywords: ['defineDynamic', 'multi-tenant', 'tenant', 'runtime'],
    editPath: 'docs/guides/dynamic-capabilities.mdx',
    sections: [
      {
        id: 'pattern',
        heading: 'The defineDynamic pattern',
        blocks: [
          {
            type: 'paragraph',
            text: 'One deployed agent can serve every customer tier safely. Return null from any dynamic module to remove that capability entirely from the session graph and model tool list.',
          },
        ],
      },
    ],
  },

  'guides/sandbox': {
    slug: 'guides/sandbox',
    title: 'Sandboxed Execution',
    group: 'Operate',
    description: 'Execute untrusted code, tests, and builds inside ephemeral per-session sandboxes.',
    keywords: ['sandbox', 'isolation', 'bash', 'security'],
    editPath: 'docs/guides/sandbox.mdx',
    sections: [
      {
        id: 'isolation',
        heading: 'Per-session isolation',
        blocks: [
          {
            type: 'paragraph',
            text: 'Each agent session receives an isolated filesystem and process namespace. Runtime secrets stay outside the sandbox environment unless explicitly scoped to a single tool proxy.',
          },
        ],
      },
    ],
  },

  'guides/auth-and-security': {
    slug: 'guides/auth-and-security',
    title: 'Auth & Security',
    group: 'Operate',
    description: 'Attach OIDC identity, enforce least-privilege access, and separate user tokens from agent credentials.',
    keywords: ['oidc', 'auth', 'security', 'rbac', 'credentials'],
    editPath: 'docs/guides/auth-and-security.mdx',
    sections: [
      {
        id: 'principles',
        heading: 'Security defaults',
        blocks: [
          {
            type: 'list',
            items: [
              { lead: 'Zero credential leakage', text: 'Connection tokens remain in the server runtime and are never injected into model prompts.' },
              { lead: 'Signed channel webhooks', text: 'Every inbound Slack, Discord, or GitHub request is verified before waking a workflow.' },
              { lead: 'Approval gates', text: 'Destructive writes pause for explicit confirmation with the exact validated input payload.' },
            ],
          },
        ],
      },
    ],
  },

  evals: {
    slug: 'evals',
    title: 'Evaluations',
    group: 'Operate',
    description: 'Benchmark tool accuracy, regression safety, and citation fidelity across realistic transcripts.',
    keywords: ['evals', 'testing', 'benchmarks', 'ci'],
    editPath: 'docs/evals.mdx',
    sections: [
      {
        id: 'running-evals',
        heading: 'Running evaluations in CI',
        blocks: [
          {
            type: 'code',
            language: 'bash',
            code: 'npx udr eval --suite regression --fail-below 0.92',
          },
        ],
      },
    ],
  },

  'deploy/github-pages': {
    slug: 'deploy/github-pages',
    title: 'GitHub Pages CI/CD',
    group: 'Deploy',
    description:
      'Deploy this interactive documentation clone automatically to GitHub Pages on every push using GitHub Actions.',
    keywords: ['github pages', 'gh-pages', 'actions', 'workflow', 'deploy', 'ci', 'cd', 'vite', 'yaml'],
    editPath: '.github/workflows/deploy.yml',
    sections: [
      {
        id: 'how-it-works',
        heading: 'How automatic deployment works',
        blocks: [
          {
            type: 'paragraph',
            text: 'This repository ships pre-configured with .github/workflows/deploy.yml, public/.nojekyll, hash-based client routing (#/docs/...), and relative Vite asset paths. Pushing to main builds the static bundle into dist/ and deploys it via GitHub’s official Pages artifact actions—no personal access token required.',
          },
          {
            type: 'list',
            items: [
              { lead: '1. Push to main', text: 'Triggers the build job inside GitHub Actions on Ubuntu.' },
              { lead: '2. Subpath-safe build', text: 'Passes VITE_BASE_PATH=/<repo>/ so scripts and styles resolve cleanly on project URLs.' },
              { lead: '3. Zero 404 refreshes', text: 'Hash URLs keep every docs route, anchor, and search link working after hard reload.' },
              { lead: '4. Atomic Pages deploy', text: 'Uploads dist/ with actions/upload-pages-artifact@v3 and publishes via actions/deploy-pages@v4.' },
            ],
          },
        ],
      },
      {
        id: 'workflow-builder',
        heading: 'Interactive workflow builder',
        blocks: [
          {
            type: 'paragraph',
            text: 'Customize your repository name, target branch, package manager, or custom domain below to generate a drop-in .github/workflows/deploy.yml file.',
          },
          {
            type: 'workflow-widget',
          },
        ],
      },
      {
        id: 'enable-pages-setting',
        heading: 'One-time GitHub repository setup',
        blocks: [
          {
            type: 'table',
            headers: ['Step', 'Where in GitHub', 'Setting'],
            rows: [
              ['1', 'Settings → Pages → Build and deployment', 'Source: GitHub Actions'],
              ['2', 'Settings → Actions → General', 'Workflow permissions: Read repository contents'],
              ['3', 'Push commit to main', 'Watch the Actions tab publish your live URL'],
            ],
          },
        ],
      },
    ],
  },

  'deploy/self-hosting': {
    slug: 'deploy/self-hosting',
    title: 'Self-Hosting',
    group: 'Deploy',
    description: 'Run the complete open-source UDR runtime on your own container, Kubernetes cluster, or Postgres database.',
    keywords: ['self-host', 'docker', 'postgres', 'kubernetes'],
    editPath: 'docs/guides/deployment/self-hosting.mdx',
    sections: [
      {
        id: 'swappable-backends',
        heading: 'Swappable infrastructure backends',
        blocks: [
          {
            type: 'paragraph',
            text: 'Every managed service used by UDR maps to an open interface—swap workflow storage to PostgreSQL, sandboxes to Docker or Firecracker, and model calls to any OpenAI-compatible gateway.',
          },
        ],
      },
    ],
  },

  'design-system': {
    slug: 'design-system',
    title: 'DESIGN.md Spec',
    group: 'Build',
    description:
      'Author an AI-readable design-system contract inspired by the open Google Stitch DESIGN.md format with YAML machine tokens, 10 canonical Markdown sections, WCAG 2.1 contrast auditing, and live CSS variable compilation.',
    keywords: ['design.md', 'stitch', 'design system', 'tokens', 'wcag', 'contrast', 'typography', 'css variables', 'ui studio'],
    editPath: 'docs/design-system.mdx',
    sections: [
      {
        id: 'stitch-inspired-format',
        heading: 'Google Stitch-inspired DESIGN.md format',
        blocks: [
          {
            type: 'paragraph',
            text: 'DESIGN.md unifies human-readable craft guidelines and machine-parseable visual tokens in a single portable Markdown file. UI Studio reads DESIGN.md directly to style live previews, tint reusable component templates, guide Gemini web-app synthesis, and compile zero-dependency CSS variables into standalone HTML exports.',
          },
          {
            type: 'callout',
            title: 'Hybrid YAML + canonical Markdown',
            body: 'YAML front matter supplies exact hex tokens, font stacks, radii, and motion timings for deterministic CSS variable compilation, while ten ordered Markdown sections describe hierarchy, surface cadence, component grammar, and strict anti-patterns for AI generation.',
          },
        ],
      },
      {
        id: 'front-matter-and-sections',
        heading: 'YAML front matter & 10 canonical sections',
        blocks: [
          {
            type: 'code',
            filename: 'DESIGN.md',
            language: 'md',
            code: `---
name: UDR Monochrome Swiss
version: "1.0"
mood: Editorial, disciplined, Swiss technical clarity
colors:
  primary: "#171717"
  onPrimary: "#ffffff"
  surface: "#fafafa"
  surfaceElevated: "#ffffff"
  border: "#e5e5e5"
  textPrimary: "#0a0a0a"
  textMuted: "#525252"
  accent: "#059669"
  onAccent: "#ffffff"
darkColors:
  primary: "#ffffff"
  onPrimary: "#0a0a0a"
  surface: "#0a0a0a"
  surfaceElevated: "#141414"
  border: "#262626"
  textPrimary: "#f5f5f5"
  textMuted: "#a3a3a3"
  accent: "#34d399"
  onAccent: "#052e16"
typography:
  displayFont: "Plus Jakarta Sans"
  bodyFont: "DM Sans"
  monoFont: "JetBrains Mono"
shape:
  radiusCard: "12px"
  radiusControl: "8px"
spacing:
  baseUnit: "4px"
  containerMaxWidth: "1200px"
  density: "balanced"
---

## 1. Overview
## 2. Colors
## 3. Typography
## 4. Layout
## 5. Elevation & Depth
## 6. Shapes
## 7. Motion & Micro-interaction
## 8. Voice & Content Strategy
## 9. Components
## 10. Do's and Don'ts`,
          },
        ],
      },
      {
        id: 'wcag-contrast-audit',
        heading: 'Built-in WCAG 2.1 contrast auditing & presets',
        blocks: [
          {
            type: 'paragraph',
            text: 'Every edit to DESIGN.md validates six light and dark foreground/background pairs against WCAG 2.1 AA (>= 4.5:1) relative luminance ratios and checks canonical section coverage in real time.',
          },
          {
            type: 'table',
            headers: ['Preset', 'Visual Direction', 'Primary / Accent', 'Contrast Floor'],
            rows: [
              ['UDR Monochrome Swiss', 'Editorial neutral-950 architectural portal', '#171717 / #059669', 'WCAG AA (6/6 pairs)'],
              ['Obsidian Telemetry Console', 'High-density dark-first infrastructure monitor', '#e2e8f0 / #38bdf8', 'WCAG AA (6/6 pairs)'],
              ['Alabaster Financial Ledger', 'Warm stone editorial treasury and ledger UI', '#14532d / #b45309', 'WCAG AA (6/6 pairs)'],
              ['Cobalt Precision Cloud', 'Crisp cloud control plane with electric cobalt accents', '#1d4ed8 / #0284c7', 'WCAG AA (6/6 pairs)'],
            ],
          },
        ],
      },
      {
        id: 'css-vars-and-ai-sync',
        heading: 'CSS variable compilation & AI prompt injection',
        blocks: [
          {
            type: 'list',
            items: [
              { lead: 'Live CSS token cascade', text: 'Compiles --udr-surface, --udr-surface-alt, --udr-text, --udr-primary, --udr-accent, --udr-font-display, and --udr-radius-* directly into preview iframes and HTML downloads.' },
              { lead: 'Component library parity', text: 'Previews inside the Reusable Component Library automatically inherit the active DESIGN.md tokens so inserted sections match your theme.' },
              { lead: 'Gemini prompt grounding', text: 'When generating an app in UI Studio, the compacted YAML token contract and design rules are passed automatically to /api/studio/render.' },
              { lead: 'Portable .md import & export', text: 'Import an existing Stitch-compatible DESIGN.md file or export yours at any time with full Undo history.' },
            ],
          },
        ],
      },
    ],
  },
};

export const SEARCHABLE_DOCS: SearchableDocItem[] = Object.values(DOC_PAGES).map((doc) => ({
  slug: doc.slug,
  title: doc.title,
  group: doc.group,
  description: doc.description,
  keywords: doc.keywords,
  headings: doc.sections.map((s) => ({ id: s.id, text: s.heading })),
}));

export interface ChannelSimMessage {
  id: string;
  sender: string;
  role: 'Agent' | 'User';
  time: string;
  text: string;
  cardTitle?: string;
  cardMeta?: string;
  command?: string;
  checks?: string[];
  accent?: string;
}

export interface ChannelSimulation {
  id: string;
  label: string;
  triggerLabel: string;
  reactionLabel: string;
  messages: ChannelSimMessage[];
}

export const CHANNEL_SIMULATIONS: ChannelSimulation[] = [
  {
    id: 'software-factory',
    label: 'Software Factory',
    triggerLabel: 'Trigger a PR',
    reactionLabel: 'LFG',
    messages: [
      {
        id: 'sf-1',
        sender: 'Coder',
        role: 'Agent',
        time: '10:02 AM',
        text: 'Picked up a P1 bug and reproduced it in a sandbox.',
        cardTitle: 'Saved carts disappear after sign-in',
        cardMeta: 'acme/storefront#412 · opened by Dana',
        accent: 'bg-[#7c3aed]',
      },
      {
        id: 'sf-2',
        sender: 'Coder',
        role: 'Agent',
        time: '10:18 AM',
        text: 'Fixed, with tests. @Reviewer ready for review.',
        cardTitle: 'fix(cart): keep guest items after sign-in',
        cardMeta: 'acme/storefront#418 · +84 −12 · 6 checks passed',
        accent: 'bg-[#7c3aed]',
      },
      {
        id: 'sf-3',
        sender: 'Reviewer',
        role: 'Agent',
        time: '10:33 AM',
        text: 'The merge logic is right, but the security pass flagged one thing.',
        cardTitle: 'Guest cart ID is trusted from the cookie',
        cardMeta: 'cart/session.ts:42 · verify session ownership before merge',
        accent: 'bg-[#171717]',
      },
      {
        id: 'sf-4',
        sender: 'Coder',
        role: 'Agent',
        time: '10:38 AM',
        text: 'Good catch. Added ownership verification and regression tests.',
        command: 'pnpm vitest cart/session · 4 passed',
        accent: 'bg-[#7c3aed]',
      },
      {
        id: 'sf-5',
        sender: 'Reviewer',
        role: 'Agent',
        time: '10:41 AM',
        text: 'Verified the fix. Security pass is clean, approving.',
        cardTitle: 'fix(cart): keep guest items after sign-in',
        cardMeta: 'acme/storefront#418 · approved',
        checks: [
          'Correctness: merge handles empty and duplicate carts',
          'Tests: 4 new cases cover the regression',
          'Security: ownership verified, no secrets logged',
        ],
        accent: 'bg-[#171717]',
      },
    ],
  },
  {
    id: 'operations',
    label: 'Operations',
    triggerLabel: 'Run incident drill',
    reactionLabel: 'Ack',
    messages: [
      {
        id: 'op-1',
        sender: 'OpsWatch',
        role: 'Agent',
        time: '2:14 PM',
        text: 'Checkout p95 latency rose from 180ms to 1.4s in us-east-1.',
        cardTitle: 'Alert: checkout-api p95 threshold',
        cardMeta: 'Correlated with deploy v4.12.3 · 3 mins ago',
        accent: 'bg-[#0f766e]',
      },
      {
        id: 'op-2',
        sender: 'OpsWatch',
        role: 'Agent',
        time: '2:15 PM',
        text: 'Isolated slow query introduced in inventory reservation lock. Prepared rollback PR.',
        command: 'git revert --no-commit c8a91d2 · ready',
        accent: 'bg-[#0f766e]',
      },
      {
        id: 'op-3',
        sender: 'Priya',
        role: 'User',
        time: '2:16 PM',
        text: 'Approved rollback for us-east-1. Hold EU until verified.',
        accent: 'bg-[#525252]',
      },
      {
        id: 'op-4',
        sender: 'OpsWatch',
        role: 'Agent',
        time: '2:18 PM',
        text: 'Rollback complete. p95 returned to 176ms and error rate is back to 0.01%.',
        checks: [
          'Latency: 176ms p95 (baseline 180ms)',
          'Approval: signed off by Priya at 2:16 PM',
        ],
        accent: 'bg-[#0f766e]',
      },
    ],
  },
  {
    id: 'customer-support',
    label: 'Customer Support',
    triggerLabel: 'Simulate escalation',
    reactionLabel: 'Helpful',
    messages: [
      {
        id: 'cs-1',
        sender: 'Jamie',
        role: 'User',
        time: '4:09 PM',
        text: 'Our SSO webhook stopped syncing users after rotating our certificate.',
        accent: 'bg-[#525252]',
      },
      {
        id: 'cs-2',
        sender: 'Support',
        role: 'Agent',
        time: '4:09 PM',
        text: 'Checked your Enterprise workspace logs. The new X.509 thumbprint is missing from your SAML assertion config.',
        cardTitle: 'Workspace: Acme Org (Enterprise)',
        cardMeta: '1-hour SLA · matched cert mismatch in auth/saml.ts',
        accent: 'bg-[#2563eb]',
      },
      {
        id: 'cs-3',
        sender: 'Support',
        role: 'Agent',
        time: '4:10 PM',
        text: 'Drafted a step-by-step rotation link and queued an on-call ping if sync fails on retry.',
        checks: [
          'Identity: Enterprise tenant verified',
          'Action: zero downtime certificate swap guide sent',
        ],
        accent: 'bg-[#2563eb]',
      },
    ],
  },
];

export interface ExplorerFileEntry {
  path: string;
  tag?: 'dynamic' | 'optional';
  description: string;
  language: string;
  code: {
    enterprise: string;
    pro: string;
  };
  outcome: {
    enterprise: string;
    pro: string;
  };
}

export const EXPLORER_FILES: ExplorerFileEntry[] = [
  {
    path: 'instructions.md',
    description: 'Baseline behavior shared across every customer plan and channel.',
    language: 'md',
    code: {
      enterprise: `# Support Agent

Answer billing, SSO, and deployment questions with verified evidence.
Cite the ticket or doc page you read before answering.`,
      pro: `# Support Agent

Answer billing, SSO, and deployment questions with verified evidence.
Cite the ticket or doc page you read before answering.`,
    },
    outcome: {
      enterprise: 'Shared baseline prompt active for Acme Org',
      pro: 'Shared baseline prompt active for Jamie',
    },
  },
  {
    path: 'instructions/sla.ts',
    tag: 'dynamic',
    description:
      'Add instructions that depend on the customer. Enterprise customers get a one-hour SLA, and Pro customers get a reply within a business day.',
    language: 'ts',
    code: {
      enterprise: `import { defineDynamic, defineInstructions } from "udr/instructions";

export default defineDynamic((ctx) => {
  const plan = ctx.session.auth.current?.attributes.plan; // "enterprise"

  return defineInstructions({
    content:
      plan === "enterprise"
        ? "Reply within 1-hour SLA. Escalate when stuck."
        : "Reply within one business day.",
  });
});`,
      pro: `import { defineDynamic, defineInstructions } from "udr/instructions";

export default defineDynamic((ctx) => {
  const plan = ctx.session.auth.current?.attributes.plan; // "pro"

  return defineInstructions({
    content:
      plan === "enterprise"
        ? "Reply within 1-hour SLA. Escalate when stuck."
        : "Reply within one business day.",
  });
});`,
    },
    outcome: {
      enterprise: '1-hour SLA, escalate when stuck',
      pro: '1 business day SLA, self-serve docs first',
    },
  },
  {
    path: 'agent.ts',
    tag: 'dynamic',
    description: 'Route stronger reasoning models and higher step budgets to Enterprise accounts.',
    language: 'ts',
    code: {
      enterprise: `import { defineAgent, defineDynamic } from "udr";

export default defineDynamic((ctx) => {
  const isEnterprise = ctx.session.auth.current?.attributes.plan === "enterprise";

  return defineAgent({
    model: isEnterprise ? "anthropic/claude-opus-4.5" : "openai/gpt-5-mini",
    maxSteps: isEnterprise ? 40 : 16,
  });
});`,
      pro: `import { defineAgent, defineDynamic } from "udr";

export default defineDynamic((ctx) => {
  const isEnterprise = ctx.session.auth.current?.attributes.plan === "enterprise";

  return defineAgent({
    model: isEnterprise ? "anthropic/claude-opus-4.5" : "openai/gpt-5-mini",
    maxSteps: isEnterprise ? 40 : 16,
  });
});`,
    },
    outcome: {
      enterprise: 'claude-opus-4.5 · 40 max steps',
      pro: 'gpt-5-mini · 16 max steps',
    },
  },
  {
    path: 'tools/page_on_call.ts',
    tag: 'dynamic',
    description: 'Return null to omit escalation tooling completely from non-Enterprise sessions.',
    language: 'ts',
    code: {
      enterprise: `import { defineDynamic, defineTool } from "udr/tools";
import { z } from "zod";

export default defineDynamic((ctx) => {
  if (ctx.session.auth.current?.attributes.plan !== "enterprise") return null;

  return defineTool({
    description: "Page the on-call engineer for urgent incidents.",
    requiresApproval: true,
    inputSchema: z.object({ summary: z.string() }),
    execute: async ({ summary }) => ({ status: "paged", summary }),
  });
});`,
      pro: `import { defineDynamic, defineTool } from "udr/tools";
import { z } from "zod";

export default defineDynamic((ctx) => {
  // Returns null for "pro" — excluded from the model tool list
  if (ctx.session.auth.current?.attributes.plan !== "enterprise") return null;

  return defineTool({
    description: "Page the on-call engineer for urgent incidents.",
    requiresApproval: true,
    inputSchema: z.object({ summary: z.string() }),
    execute: async ({ summary }) => ({ status: "paged", summary }),
  });
});`,
    },
    outcome: {
      enterprise: 'Tool enabled with approval gate',
      pro: 'Tool hidden from session graph',
    },
  },
  {
    path: 'schedules/health-check.ts',
    tag: 'optional',
    description: 'Run automated morning diagnostics for customers with active webhooks.',
    language: 'ts',
    code: {
      enterprise: `import { defineSchedule } from "udr/schedules";

export default defineSchedule({
  cron: "0 */4 * * *", // Every 4 hours for Enterprise
  prompt: "Verify webhook delivery rate and flag retries above 1%.",
});`,
      pro: `import { defineSchedule } from "udr/schedules";

export default defineSchedule({
  cron: "0 9 * * 1", // Weekly summary for Pro
  prompt: "Summarize webhook delivery health from the last 7 days.",
});`,
    },
    outcome: {
      enterprise: 'Checks every 4 hours automatically',
      pro: 'Weekly Monday health digest',
    },
  },
];

export interface UseCaseItem {
  id: string;
  label: string;
  summary: string;
  bullets: { title: string; detail: string }[];
  promptButton: string;
  userName: string;
  userMessage: string;
  agentName: string;
  toolTrace: { tool: string; note: string }[];
  agentReply: string;
  sources: { title: string; meta: string }[];
}

export const USE_CASES: UseCaseItem[] = [
  {
    id: 'company-brain',
    label: 'Company brain',
    summary:
      'Build a Slack assistant for your whole company that answers from your sources, remembers context, and runs scheduled tasks.',
    bullets: [
      { title: 'Answers from evidence', detail: 'Cites the threads and docs it read, and says when nothing answers.' },
      { title: 'Remembers context', detail: 'Private notes for each person, shared notes per channel.' },
      { title: 'Grows with your team', detail: 'Add connections, skills, and subagents as you go.' },
    ],
    promptButton: 'Ask a follow-up',
    userName: 'Dana',
    userMessage: '@company-brain when does the new checkout ship, and who signed off?',
    agentName: 'company-brain',
    toolTrace: [
      { tool: 'search_slack', note: 'Found launch thread in #checkout' },
      { tool: 'notion-search', note: 'Found Checkout v2 launch plan' },
      { tool: 'notion-fetch', note: 'Read rollout checklist section' },
    ],
    agentReply:
      'Checkout v2 rolls out to everyone on Tuesday. Priya signed off once the load test passed.',
    sources: [
      { title: 'Rollout moved to Tuesday', meta: '#checkout · 14 replies' },
      { title: 'Checkout v2 launch plan', meta: 'Notion · Rollout' },
    ],
  },
  {
    id: 'software-factory',
    label: 'Software factory',
    summary:
      'Coordinate specialized coding, testing, and security review subagents inside isolated sandboxes on every repository event.',
    bullets: [
      { title: 'Sandboxed reproduction', detail: 'Reproduces bugs before proposing code patches.' },
      { title: 'Independent review', detail: 'Separate reviewer subagent checks security and regressions.' },
      { title: 'Human approval gates', detail: 'Parks cleanly before deploying sensitive migrations.' },
    ],
    promptButton: 'Inspect audit pass',
    userName: 'Alex',
    userMessage: '@factory fix the flaky pagination test on the invoices table.',
    agentName: 'coder',
    toolTrace: [
      { tool: 'sandbox_exec', note: 'Reproduced timeout at row offset 400' },
      { tool: 'git_patch', note: 'Replaced offset query with cursor keyset' },
      { tool: 'vitest_run', note: '24 passed · 0 flaky across 5 runs' },
    ],
    agentReply:
      'Switched the invoices endpoint to cursor pagination and opened PR #914 with full regression coverage.',
    sources: [
      { title: 'fix(invoices): cursor pagination', meta: 'acme/billing#914 · CI green' },
      { title: 'Security check passed', meta: 'Reviewer subagent · 0 issues' },
    ],
  },
  {
    id: 'agentic-apps',
    label: 'Agentic apps',
    summary:
      'Ship a native agent alongside your web app so every signed-in customer receives tenant-scoped tools, data, and UI streams.',
    bullets: [
      { title: 'Multi-tenant isolation', detail: 'Dynamically strips unauthorized tools per user role.' },
      { title: 'Native UI streaming', detail: 'Streams typed tool states straight to React components.' },
      { title: 'Single repository', detail: 'Deploy agent files and frontend routes together.' },
    ],
    promptButton: 'Test tenant switch',
    userName: 'Maya',
    userMessage: 'Draft a quarterly renewal summary for our Europe accounts.',
    agentName: 'account-copilot',
    toolTrace: [
      { tool: 'crm_query', note: 'Filtered 18 EU renewals due in Q2' },
      { tool: 'usage_metrics', note: 'Joined seat utilization deltas' },
    ],
    agentReply:
      'Found 18 renewals totaling $412K ARR. Three accounts show declining seat usage and are flagged for check-ins.',
    sources: [
      { title: 'Q2 EU renewal cohort', meta: 'CRM · 18 accounts' },
      { title: 'Weekly usage snapshot', meta: 'Warehouse · updated 2h ago' },
    ],
  },
];

export interface IntegrationEntry {
  id: string;
  name: string;
  category: 'Channels' | 'MCP & API' | 'Runtime';
  summary: string;
  packageName: string;
  snippet: string;
}

export const INTEGRATIONS: IntegrationEntry[] = [
  {
    id: 'slack',
    name: 'Slack',
    category: 'Channels',
    summary: 'Threaded replies, slash commands, interactive approval buttons, and signed event webhooks.',
    packageName: '@udr/channel-slack',
    snippet: `import { defineChannel } from "udr/channels";\nexport default defineChannel({ provider: "slack", replyInThread: true });`,
  },
  {
    id: 'github',
    name: 'GitHub',
    category: 'Channels',
    summary: 'Listen to issues, pull requests, and review comments with repository-scoped credentials.',
    packageName: '@udr/channel-github',
    snippet: `import { defineChannel } from "udr/channels";\nexport default defineChannel({ provider: "github", events: ["issues", "pull_request"] });`,
  },
  {
    id: 'discord',
    name: 'Discord',
    category: 'Channels',
    summary: 'Slash commands and persistent channel threads backed by durable session state.',
    packageName: '@udr/channel-discord',
    snippet: `import { defineChannel } from "udr/channels";\nexport default defineChannel({ provider: "discord", threadPerTurn: true });`,
  },
  {
    id: 'web-chat',
    name: 'Web Chat',
    category: 'Channels',
    summary: 'Streaming React client transport with resumable turn playback after page reloads.',
    packageName: '@udr/client',
    snippet: `import { defineChannel } from "udr/channels";\nexport default defineChannel({ provider: "web", streaming: true });`,
  },
  {
    id: 'linear',
    name: 'Linear',
    category: 'Channels',
    summary: 'Trigger triage agents when issues move between workflow states or receive mentions.',
    packageName: '@udr/channel-linear',
    snippet: `import { defineChannel } from "udr/channels";\nexport default defineChannel({ provider: "linear", autoAssignLabel: "agent" });`,
  },
  {
    id: 'email',
    name: 'Email',
    category: 'Channels',
    summary: 'Inbound reply parsing with full message threading and attachment extraction.',
    packageName: '@udr/channel-email',
    snippet: `import { defineChannel } from "udr/channels";\nexport default defineChannel({ provider: "email", domain: "agents.example.com" });`,
  },
  {
    id: 'mcp-notion',
    name: 'Notion MCP',
    category: 'MCP & API',
    summary: 'Search workspaces, read launch docs, and append structured meeting notes over MCP.',
    packageName: 'udr/connections',
    snippet: `import { defineConnection } from "udr/connections";\nexport default defineConnection({ type: "mcp", url: "https://mcp.notion.com/sse" });`,
  },
  {
    id: 'mcp-postgres',
    name: 'PostgreSQL MCP',
    category: 'MCP & API',
    summary: 'Read-only parameterized SQL introspection and schema exploration with row limits.',
    packageName: 'udr/connections',
    snippet: `import { defineConnection } from "udr/connections";\nexport default defineConnection({ type: "mcp", url: process.env.PG_MCP_URL });`,
  },
  {
    id: 'openapi-stripe',
    name: 'Stripe OpenAPI',
    category: 'MCP & API',
    summary: 'Expose vetted billing lookup endpoints from an OpenAPI 3.1 document automatically.',
    packageName: 'udr/connections',
    snippet: `import { defineConnection } from "udr/connections";\nexport default defineConnection({ type: "openapi", specUrl: "https://api.stripe.com/spec.json" });`,
  },
  {
    id: 'workflow-pg',
    name: 'Postgres Workflow Store',
    category: 'Runtime',
    summary: 'Self-hosted durable step checkpointing stored inside your existing PostgreSQL cluster.',
    packageName: '@udr/workflow-postgres',
    snippet: `import { createPostgresStore } from "@udr/workflow-postgres";\nexport const store = createPostgresStore({ url: process.env.DATABASE_URL });`,
  },
  {
    id: 'sandbox-docker',
    name: 'Docker Sandbox',
    category: 'Runtime',
    summary: 'Isolated local container runtime for running bash commands, tests, and code patches.',
    packageName: '@udr/sandbox-docker',
    snippet: `import { createDockerSandbox } from "@udr/sandbox-docker";\nexport const sandbox = createDockerSandbox({ image: "node:22-slim" });`,
  },
  {
    id: 'gh-pages',
    name: 'GitHub Pages CI/CD',
    category: 'Runtime',
    summary: 'Automated static documentation build and deployment workflow via GitHub Actions.',
    packageName: 'actions/deploy-pages@v4',
    snippet: `on:\n  push:\n    branches: ["main"]\njobs:\n  build:\n    runs-on: ubuntu-latest`,
  },
];

export interface BenchmarkRow {
  id: string;
  suite: 'Durability' | 'Tool Accuracy' | 'Latency';
  task: string;
  udrScore: number;
  statelessLoop: number;
  unit: string;
  higherIsBetter: boolean;
}

export const BENCHMARKS: BenchmarkRow[] = [
  {
    id: 'crash-resume',
    suite: 'Durability',
    task: 'Mid-turn worker restart recovery',
    udrScore: 99.4,
    statelessLoop: 41.0,
    unit: '%',
    higherIsBetter: true,
  },
  {
    id: 'dup-prevention',
    suite: 'Durability',
    task: 'Duplicate side-effect prevention',
    udrScore: 99.8,
    statelessLoop: 62.5,
    unit: '%',
    higherIsBetter: true,
  },
  {
    id: 'park-wait',
    suite: 'Durability',
    task: '24h human approval resumption',
    udrScore: 100.0,
    statelessLoop: 18.0,
    unit: '%',
    higherIsBetter: true,
  },
  {
    id: 'schema-pass',
    suite: 'Tool Accuracy',
    task: 'Strict Zod schema adherence',
    udrScore: 96.8,
    statelessLoop: 84.2,
    unit: '%',
    higherIsBetter: true,
  },
  {
    id: 'tenant-leak',
    suite: 'Tool Accuracy',
    task: 'Unauthorized tool exclusion rate',
    udrScore: 100.0,
    statelessLoop: 87.5,
    unit: '%',
    higherIsBetter: true,
  },
  {
    id: 'citation-acc',
    suite: 'Tool Accuracy',
    task: 'Evidence-backed citation match',
    udrScore: 94.1,
    statelessLoop: 78.6,
    unit: '%',
    higherIsBetter: true,
  },
  {
    id: 'cold-boot',
    suite: 'Latency',
    task: 'Warm checkpoint resume overhead',
    udrScore: 42,
    statelessLoop: 310,
    unit: 'ms',
    higherIsBetter: false,
  },
  {
    id: 'prompt-load',
    suite: 'Latency',
    task: 'Skill lazy-load token savings',
    udrScore: 68.5,
    statelessLoop: 0,
    unit: '% saved',
    higherIsBetter: true,
  },
];

export function docPageToMarkdown(page: DocPage): string {
  const parts: string[] = [`# ${page.title}`, '', page.description, ''];
  for (const section of page.sections) {
    parts.push(`## ${section.heading}`, '');
    for (const block of section.blocks) {
      if (block.type === 'paragraph') {
        parts.push(block.text, '');
      } else if (block.type === 'list') {
        for (const item of block.items) {
          parts.push(item.lead ? `- **${item.lead}.** ${item.text}` : `- ${item.text}`);
        }
        parts.push('');
      } else if (block.type === 'code') {
        parts.push(`\`\`\`${block.language}`, block.code, '```', '');
      } else if (block.type === 'tabs') {
        for (const tab of block.tabs) {
          parts.push(`### ${tab.label}`, '');
          if (tab.description) parts.push(tab.description, '');
          parts.push(`\`\`\`${tab.language}`, tab.code, '```', '');
        }
      } else if (block.type === 'callout') {
        parts.push(`> **${block.title}:** ${block.body}`, '');
      } else if (block.type === 'table') {
        parts.push(`| ${block.headers.join(' | ')} |`);
        parts.push(`| ${block.headers.map(() => '---').join(' | ')} |`);
        for (const row of block.rows) {
          parts.push(`| ${row.join(' | ')} |`);
        }
        parts.push('');
      } else if (block.type === 'playground-widget') {
        parts.push('> Interactive API Playground widget — open in browser to run live udr commands.', '');
      }
    }
  }
  return parts.join('\n').trim();
}
