import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import {
  WorkflowConfig,
  generateGitHubPagesWorkflow,
  generateViteConfigSnippet,
} from '../utils/docsUtils';
import { CodeBlock } from './CodeBlock';

export function WorkflowGenerator() {
  const [config, setConfig] = useState<WorkflowConfig>({
    repoName: 'udr-docs',
    branch: 'main',
    nodeVersion: '22',
    packageManager: 'npm',
    customDomain: '',
    useRelativeBase: false,
    includePrPreviewCheck: true,
  });

  const [activeTab, setActiveTab] = useState<'workflow' | 'vite'>('workflow');

  const yamlCode = useMemo(() => generateGitHubPagesWorkflow(config), [config]);
  const viteCode = useMemo(() => generateViteConfigSnippet(config), [config]);

  const handleDownload = () => {
    const blob = new Blob([yamlCode], { type: 'text/yaml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'deploy.yml';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#101010]">
      <div className="grid grid-cols-1 divide-y divide-neutral-200 lg:grid-cols-12 lg:divide-x lg:divide-y-0 dark:divide-neutral-800">
        {/* Controls */}
        <div className="space-y-5 p-6 lg:col-span-4">
          <div>
            <label
              htmlFor="wf-repo-name"
              className="block text-xs font-medium text-neutral-700 dark:text-neutral-300"
            >
              Repository name
            </label>
            <input
              id="wf-repo-name"
              type="text"
              value={config.repoName}
              onChange={(e) => setConfig((prev) => ({ ...prev, repoName: e.target.value }))}
              placeholder="udr-docs"
              className="mt-1.5 w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 font-mono text-sm text-neutral-950 focus:border-neutral-400 focus:outline-none dark:border-neutral-800 dark:bg-[#171717] dark:text-neutral-100"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="wf-branch"
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300"
              >
                Deploy branch
              </label>
              <input
                id="wf-branch"
                type="text"
                value={config.branch}
                onChange={(e) => setConfig((prev) => ({ ...prev, branch: e.target.value }))}
                placeholder="main"
                className="mt-1.5 w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 font-mono text-sm text-neutral-950 focus:border-neutral-400 focus:outline-none dark:border-neutral-800 dark:bg-[#171717] dark:text-neutral-100"
              />
            </div>

            <div>
              <label
                htmlFor="wf-node"
                className="block text-xs font-medium text-neutral-700 dark:text-neutral-300"
              >
                Node version
              </label>
              <select
                id="wf-node"
                value={config.nodeVersion}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    nodeVersion: e.target.value as WorkflowConfig['nodeVersion'],
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 font-mono text-sm text-neutral-950 focus:border-neutral-400 focus:outline-none dark:border-neutral-800 dark:bg-[#171717] dark:text-neutral-100"
              >
                <option value="20">20</option>
                <option value="22">22</option>
                <option value="24">24</option>
              </select>
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-neutral-700 dark:text-neutral-300">
              Package manager
            </span>
            <div
              role="group"
              aria-label="Package manager"
              className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg bg-neutral-100 p-1 dark:bg-[#1a1a1a]"
            >
              {(['npm', 'pnpm', 'bun'] as const).map((pm) => {
                const active = config.packageManager === pm;
                return (
                  <button
                    key={pm}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setConfig((prev) => ({ ...prev, packageManager: pm }))}
                    className={`rounded-md py-1.5 font-mono text-xs font-medium transition-colors ${
                      active
                        ? 'bg-white text-neutral-950 shadow-sm dark:bg-neutral-800 dark:text-white'
                        : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                    }`}
                  >
                    {pm}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="wf-domain"
              className="block text-xs font-medium text-neutral-700 dark:text-neutral-300"
            >
              Custom domain (optional)
            </label>
            <input
              id="wf-domain"
              type="text"
              value={config.customDomain}
              onChange={(e) => setConfig((prev) => ({ ...prev, customDomain: e.target.value }))}
              placeholder="docs.yourdomain.com"
              className="mt-1.5 w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 font-mono text-sm text-neutral-950 focus:border-neutral-400 focus:outline-none dark:border-neutral-800 dark:bg-[#171717] dark:text-neutral-100"
            />
          </div>

          <div className="space-y-2.5 pt-1 text-xs text-neutral-700 dark:text-neutral-300">
            <label className="flex cursor-pointer items-center gap-2.5">
              <input
                type="checkbox"
                checked={config.useRelativeBase}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, useRelativeBase: e.target.checked }))
                }
                className="h-4 w-4 rounded border-neutral-300 accent-neutral-900 dark:border-neutral-700 dark:accent-neutral-100"
              />
              <span>Use portable relative base (./)</span>
            </label>

            <label className="flex cursor-pointer items-center gap-2.5">
              <input
                type="checkbox"
                checked={config.includePrPreviewCheck}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, includePrPreviewCheck: e.target.checked }))
                }
                className="h-4 w-4 rounded border-neutral-300 accent-neutral-900 dark:border-neutral-700 dark:accent-neutral-100"
              />
              <span>Run build check on pull requests</span>
            </label>
          </div>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-neutral-950 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
          >
            <Download className="h-4 w-4" />
            <span>Download deploy.yml</span>
          </button>
        </div>

        {/* Live output */}
        <div className="flex flex-col p-6 lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 dark:border-neutral-800">
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => setActiveTab('workflow')}
                className={`-mb-px border-b-2 pb-2.5 font-mono text-xs font-medium transition-colors whitespace-nowrap ${
                  activeTab === 'workflow'
                    ? 'border-neutral-950 text-neutral-950 dark:border-white dark:text-white'
                    : 'border-transparent text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
                }`}
              >
                .github/workflows/deploy.yml
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('vite')}
                className={`-mb-px border-b-2 pb-2.5 font-mono text-xs font-medium transition-colors whitespace-nowrap ${
                  activeTab === 'vite'
                    ? 'border-neutral-950 text-neutral-950 dark:border-white dark:text-white'
                    : 'border-transparent text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
                }`}
              >
                vite.config.ts
              </button>
            </div>

            <span className="pb-2 font-mono text-xs text-neutral-500 dark:text-neutral-400">
              {config.customDomain.trim()
                ? `https://${config.customDomain.trim()}`
                : `https://<user>.github.io/${config.repoName.trim() || 'udr-docs'}/`}
            </span>
          </div>

          <CodeBlock
            code={activeTab === 'workflow' ? yamlCode : viteCode}
            language={activeTab === 'workflow' ? 'yaml' : 'ts'}
            filename={activeTab === 'workflow' ? '.github/workflows/deploy.yml' : 'vite.config.ts'}
            showLineNumbers
            className="flex-1"
          />
        </div>
      </div>
    </div>
  );
}
