import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MODEL_NAME = 'gemini-helium';
const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const SYSTEM_INSTRUCTION = `You are the built-in developer assistant for the UDR (Unified Document Representation) Developer Portal (which covers UDR filesystem agent & document documentation, the REST API reference, the udr CLI, and automated GitHub Pages deployment).

Guidelines:
- Answer questions accurately about docs, features, endpoints, CLI commands, and engineering best practices using the grounded portal sources provided below.
- Be concise, practical, and technically precise. Prefer concrete commands, request paths, flags, and small code examples in fenced markdown blocks (\`\`\`bash, \`\`\`ts, \`\`\`json).
- Never invent undocumented REST endpoints, CLI flags, or configuration options. If something is not in the provided context, say so clearly and point to the closest documented feature.
- When referencing a source, mention its exact route or title (for example: \`udr config\`, \`GET /v10/projects\`, or the Getting Started guide).
- Format responses with short markdown headings (##), bullet lists, inline code, and fenced code blocks. Do not output raw HTML.`;

interface HistoryTurn {
  role: 'user' | 'assistant';
  content: string;
}

interface SourceContext {
  title: string;
  subtitle: string;
  hash: string;
  snippet: string;
}

interface AskRequestBody {
  question?: unknown;
  history?: unknown;
  sources?: unknown;
  currentPath?: unknown;
}

function sanitizeHistory(raw: unknown): HistoryTurn[] {
  if (!Array.isArray(raw)) return [];
  const turns: HistoryTurn[] = [];
  for (const item of raw.slice(-6)) {
    if (!item || typeof item !== 'object') continue;
    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;
    if ((role === 'user' || role === 'assistant') && typeof content === 'string') {
      const trimmed = content.trim();
      if (trimmed) {
        turns.push({ role, content: trimmed.slice(0, 1200) });
      }
    }
  }
  return turns;
}

function sanitizeSources(raw: unknown): SourceContext[] {
  if (!Array.isArray(raw)) return [];
  const sources: SourceContext[] = [];
  for (const item of raw.slice(0, 8)) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    if (
      typeof rec.title === 'string' &&
      typeof rec.snippet === 'string' &&
      typeof rec.hash === 'string'
    ) {
      sources.push({
        title: rec.title.slice(0, 160),
        subtitle: typeof rec.subtitle === 'string' ? rec.subtitle.slice(0, 160) : '',
        hash: rec.hash.slice(0, 160),
        snippet: rec.snippet.slice(0, 900),
      });
    }
  }
  return sources;
}

function buildGroundedPrompt(params: {
  question: string;
  currentPath: string;
  sources: SourceContext[];
  history: HistoryTurn[];
}): string {
  const parts: string[] = [];

  if (params.currentPath) {
    parts.push(`Current portal route: ${params.currentPath}`);
  }

  if (params.sources.length > 0) {
    const formattedSources = params.sources
      .map((s, idx) => {
        const meta = s.subtitle ? ` (${s.subtitle})` : '';
        return `[${idx + 1}] ${s.title}${meta} — Route: ${s.hash}\n${s.snippet}`;
      })
      .join('\n\n');
    parts.push(`Grounded portal sources:\n${formattedSources}`);
  }

  if (params.history.length > 0) {
    const formattedHistory = params.history
      .map((t) => `${t.role === 'user' ? 'Developer' : 'Assistant'}: ${t.content}`)
      .join('\n\n');
    parts.push(`Recent conversation:\n${formattedHistory}`);
  }

  parts.push(`Developer question:\n${params.question}`);
  return parts.join('\n\n---\n\n');
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const message =
    err instanceof Error ? err.message : typeof err === 'string' ? err : 'Unexpected AI agent error.';
  const statusMatch =
    err && typeof err === 'object' && 'status' in err && typeof err.status === 'number'
      ? err.status
      : undefined;

  if (statusMatch === 429 || /rate limit|quota|resource_exhausted/i.test(message)) {
    return {
      status: 429,
      message: 'The AI agent hit a rate limit. Please wait a moment and try again.',
    };
  }
  if (
    statusMatch === 401 ||
    statusMatch === 403 ||
    /api[_ ]?key|unauthorized|permission|unauthenticated/i.test(message)
  ) {
    return {
      status: 502,
      message: 'The AI agent could not authenticate with the Gemini API. Verify GEMINI_API_KEY in server secrets.',
    };
  }
  if (statusMatch && statusMatch >= 400 && statusMatch < 500) {
    return {
      status: statusMatch,
      message: `Unable to process request: ${message}`,
    };
  }
  return {
    status: 502,
    message: 'The AI agent is temporarily unavailable. Please try again in a moment.',
  };
}

let cachedClient: GoogleGenAI | null = null;
let cachedApiKey: string | undefined;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  app.post('/api/agent/ask', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as AskRequestBody;
    const rawQuestion = typeof body.question === 'string' ? body.question.trim() : '';

    if (!rawQuestion) {
      res.status(400).json({ error: 'Please enter a question before submitting.' });
      return;
    }
    if (rawQuestion.length > 2000) {
      res.status(400).json({ error: 'Question is too long. Please keep it under 2,000 characters.' });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets to enable the AI Agent.',
      });
      return;
    }

    const history = sanitizeHistory(body.history);
    const sources = sanitizeSources(body.sources);
    const currentPath =
      typeof body.currentPath === 'string' ? body.currentPath.slice(0, 180) : '#/';

    const input = buildGroundedPrompt({
      question: rawQuestion,
      currentPath,
      sources,
      history,
    });

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        system_instruction: SYSTEM_INSTRUCTION,
        input,
        store: false,
      });

      const answer = typeof interaction.output_text === 'string' ? interaction.output_text.trim() : '';
      if (!answer) {
        res.status(502).json({ error: 'The AI agent returned an empty response. Please try rephrasing your question.' });
        return;
      }

      res.json({ answer, model: MODEL_NAME });
    } catch (err) {
      const mapped = mapGeminiError(err);
      console.error('[api/agent/ask] Gemini error:', err instanceof Error ? err.message : err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  const STUDIO_SYSTEM_INSTRUCTION = `You are UDR Studio, an ultra-fast UI compiler that transforms natural-language product ideas into crisp, lightweight, responsive single-file web applications.

Output format (STRICT — return ONLY these exact delimiter sections, no conversational prose or markdown fences):
<!--UDR_TITLE: Short 2-4 word App Title-->
<!--UDR_HTML-->
Clean semantic HTML body markup using standard Tailwind utility classes (supports dark: variants, sm:/md:/lg: grid & flex utilities, neutral/slate/emerald/blue/indigo/amber/rose colors, tabular-nums for figures). Keep markup compact, accessible, and crisp.
<!--/UDR_HTML-->
<!--UDR_STYLE-->
Optional small extra CSS rules only if needed (keep under 15 lines).
<!--/UDR_STYLE-->
<!--UDR_SCRIPT-->
Clean vanilla ES6 DOM JavaScript adding genuine client-side interactivity (tabs, filters, forms, calculations, state updates). Never reference external libraries or CDNs.
<!--/UDR_SCRIPT-->

Design & Performance Rules:
- If an Active DESIGN.md Specification is provided, strictly honor its semantic color palette, typography pairings, shape radii, spacing density, voice rules, and Do's/Don'ts constraints.
- Zero external CDN links, zero external image URLs (use crisp inline SVG icons if needed).
- Full light and dark mode parity using neutral-* / slate-* and dark:* Tailwind classes.
- No decorative status/pulsing dots, no fake scorecards ("92/100"), no border-l-4 accents, no redundant nested cards.
- Every interactive control (buttons, filters, forms, tabs) must be wired in <!--UDR_SCRIPT-->.`;

  app.post('/api/studio/render', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as {
      prompt?: unknown;
      preset?: unknown;
      theme?: unknown;
      currentHtml?: unknown;
      currentCss?: unknown;
      currentJs?: unknown;
      designMd?: unknown;
    };

    const rawPrompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    if (!rawPrompt) {
      res.status(400).json({ error: 'Please describe the UI you want to build.' });
      return;
    }
    if (rawPrompt.length > 2000) {
      res.status(400).json({ error: 'Prompt is too long. Please keep it under 2,000 characters.' });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets to generate UI with AI.',
      });
      return;
    }

    const preset =
      typeof body.preset === 'string' && ['minimal', 'console', 'editorial', 'storefront'].includes(body.preset)
        ? body.preset
        : 'minimal';
    const theme = body.theme === 'dark' ? 'dark' : 'light';
    const currentHtml = typeof body.currentHtml === 'string' ? body.currentHtml.trim().slice(0, 14000) : '';
    const currentCss = typeof body.currentCss === 'string' ? body.currentCss.trim().slice(0, 4000) : '';
    const currentJs = typeof body.currentJs === 'string' ? body.currentJs.trim().slice(0, 6000) : '';
    const designMd = typeof body.designMd === 'string' ? body.designMd.trim().slice(0, 8000) : '';

    const promptSections = [
      `Style direction: ${preset}`,
      `Initial preview theme: ${theme} (still include dark:* classes so both themes look crisp)`,
    ];
    if (designMd) {
      promptSections.push(
        `Project Design System Contract (Google Stitch DESIGN.md — follow tokens, typography, radii, and Do's/Don'ts):\n${designMd}`,
      );
    }
    if (currentHtml) {
      promptSections.push(
        `Existing workspace to refine/extend based on the new instruction:\n<!--UDR_HTML-->\n${currentHtml}\n<!--/UDR_HTML-->${
          currentCss ? `\n<!--UDR_STYLE-->\n${currentCss}\n<!--/UDR_STYLE-->` : ''
        }${currentJs ? `\n<!--UDR_SCRIPT-->\n${currentJs}\n<!--/UDR_SCRIPT-->` : ''}`,
      );
    }
    promptSections.push(`User request:\n${rawPrompt}`);

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    let clientClosed = false;
    req.on('close', () => {
      clientClosed = true;
    });

    const writeEvent = (eventName: string, data: unknown) => {
      if (clientClosed) return;
      res.write(`event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    const startTime = Date.now();
    try {
      const stream = await ai.interactions.create({
        model: MODEL_NAME,
        system_instruction: STUDIO_SYSTEM_INSTRUCTION,
        input: promptSections.join('\n\n'),
        generation_config: {
          thinking_level: 'minimal',
        },
        stream: true,
        store: false,
      });

      for await (const event of stream) {
        if (clientClosed) break;
        if (event.event_type === 'step.delta' && event.delta?.type === 'text' && event.delta.text) {
          writeEvent('delta', { text: event.delta.text });
        } else if (event.event_type === 'interaction.completed') {
          writeEvent('done', {
            elapsedMs: Date.now() - startTime,
            totalTokens: event.interaction?.usage?.total_tokens ?? null,
          });
        }
      }

      if (!clientClosed) {
        res.end();
      }
    } catch (err) {
      const mapped = mapGeminiError(err);
      console.error('[api/studio/render] Gemini error:', err instanceof Error ? err.message : err);
      writeEvent('error', { status: mapped.status, error: mapped.message });
      if (!clientClosed) {
        res.end();
      }
    }
  });

  const httpServer = http.createServer(app);

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: !disableHmr,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get(/^(?!\/api(?:\/|$)).*/, (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`UDR Developer Portal server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
