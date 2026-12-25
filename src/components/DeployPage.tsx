import { useEffect, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { TopRoute } from '../utils/docsUtils';
import { CodeBlock } from './CodeBlock';
import { WorkflowGenerator } from './WorkflowGenerator';

interface DeployPageProps {
  onNavigate: (view: TopRoute, docSlug?: string) => void;
}

const CHECKLIST_KEY = 'udr_docs_gh_pages_checklist_v1';

const DEPLOY_STEPS = [
  {
    id: 'workflow-file',
    title: 'Commit .github/workflows/deploy.yml',
    detail: 'Already created in this repository to build dist/ and publish via GitHub Pages actions.',
  },
  {
    id: 'nojekyll',
    title: 'Keep public/.nojekyll in place',
    detail: 'Prevents Jekyll from ignoring Vite asset paths or underscore-prefixed files.',
  },
  {
    id: 'pages-source',
    title: 'Set GitHub Pages source to GitHub Actions',
    detail: 'Open repository Settings → Pages → Build and deployment → Source: GitHub Actions.',
  },
  {
    id: 'push-main',
    title: 'Push to your main branch',
    detail: 'GitHub Actions installs dependencies, runs npm run build, and deploys automatically.',
  },
];

export function DeployPage({ onNavigate }: DeployPageProps) {
  const [checked, setChecked] = useState<Record<string, boolean>>(() => {
    try {
      const saved = window.localStorage.getItem(CHECKLIST_KEY);
      return saved ? JSON.parse(saved) : { 'workflow-file': true, nojekyll: true };
    } catch {
      return { 'workflow-file': true, nojekyll: true };
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(CHECKLIST_KEY, JSON.stringify(checked));
    } catch {
      /* ignore */
    }
  }, [checked]);

  const completedCount = DEPLOY_STEPS.filter((s) => checked[s.id]).length;

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="max-w-2xl">
        <h1 className="text-[clamp(2rem,3.5vw,2.75rem)] font-medium tracking-[-0.03em] text-neutral-950 dark:text-white">
          Deploy to GitHub Pages
        </h1>
        <p className="mt-3 text-base leading-relaxed text-neutral-600 dark:text-neutral-400">
          This interactive documentation clone is engineered for zero-config static hosting on
          GitHub Pages with automatic deployments powered by GitHub Actions.
        </p>
      </div>

      {/* Live Workflow Generator */}
      <div className="mt-10">
        <WorkflowGenerator />
      </div>

      {/* Checklist + Quick Commands */}
      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <section className="rounded-2xl border border-neutral-200 bg-white p-6 lg:col-span-7 dark:border-neutral-800 dark:bg-[#101010]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-medium text-neutral-950 dark:text-white">
                Launch checklist
              </h2>
              <p className="mt-1 text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                {completedCount} of {DEPLOY_STEPS.length} complete
              </p>
            </div>
            <button
              type="button"
              onClick={() => setChecked({})}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <ul className="mt-5 divide-y divide-neutral-200/80 dark:divide-neutral-800">
            {DEPLOY_STEPS.map((step) => {
              const isDone = !!checked[step.id];
              return (
                <li key={step.id} className="py-3.5">
                  <button
                    type="button"
                    aria-pressed={isDone}
                    onClick={() =>
                      setChecked((prev) => ({ ...prev, [step.id]: !prev[step.id] }))
                    }
                    className="flex w-full items-start gap-3 text-left"
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        isDone
                          ? 'border-neutral-950 bg-neutral-950 text-white dark:border-white dark:bg-white dark:text-neutral-950'
                          : 'border-neutral-300 bg-white dark:border-neutral-700 dark:bg-[#171717]'
                      }`}
                    >
                      {isDone && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <span>
                      <span
                        className={`block text-sm font-medium ${
                          isDone
                            ? 'text-neutral-500 line-through dark:text-neutral-400'
                            : 'text-neutral-950 dark:text-white'
                        }`}
                      >
                        {step.title}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                        {step.detail}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-[#101010]">
            <h2 className="text-lg font-medium text-neutral-950 dark:text-white">
              Verify locally before pushing
            </h2>
            <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-400">
              Run the exact production build command used by GitHub Actions:
            </p>
            <div className="mt-4">
              <CodeBlock
                language="bash"
                code={`npm ci\nVITE_BASE_PATH=./ npm run build`}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-[#101010]">
            <h2 className="text-base font-medium text-neutral-950 dark:text-white">
              Included deployment files
            </h2>
            <ul className="mt-3 space-y-2 font-mono text-xs text-neutral-600 dark:text-neutral-400">
              <li>.github/workflows/deploy.yml</li>
              <li>public/.nojekyll</li>
              <li>vite.config.ts (relative base fallback)</li>
            </ul>
            <button
              type="button"
              onClick={() => onNavigate('docs', 'deploy/github-pages')}
              className="mt-4 text-xs font-medium text-neutral-950 underline hover:opacity-75 dark:text-white"
            >
              Read the full GitHub Pages CI/CD doc
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
