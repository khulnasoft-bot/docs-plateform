import { Monitor, Moon, Sun } from 'lucide-react';
import { TopRoute, formatHashRoute } from '../utils/docsUtils';
import { UdrLogo } from './UdrLogo';

export type ThemeMode = 'light' | 'dark' | 'system';

interface FooterProps {
  theme: ThemeMode;
  onChangeTheme: (mode: ThemeMode) => void;
  onNavigate: (view: TopRoute, docSlug?: string) => void;
}

export function Footer({ theme, onChangeTheme, onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-neutral-200 bg-[#fafafa] dark:border-neutral-800 dark:bg-[#0a0a0a]">
      <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4 lg:gap-12">
          <div>
            <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
              Documentation
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-neutral-600 dark:text-neutral-400">
              {[
                { label: 'Getting Started', slug: 'getting-started' },
                { label: 'Project Structure', slug: 'concepts/project-structure' },
                { label: 'Execution Model', slug: 'concepts/execution-model' },
                { label: 'Dynamic Capabilities', slug: 'guides/dynamic-capabilities' },
              ].map((item) => (
                <li key={item.slug}>
                  <a
                    href={formatHashRoute('docs', item.slug)}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('docs', item.slug);
                    }}
                    className="transition-colors hover:text-neutral-950 dark:hover:text-white"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
              Capabilities
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-neutral-600 dark:text-neutral-400">
              {[
                { label: 'Tools', slug: 'tools' },
                { label: 'Skills', slug: 'skills' },
                { label: 'Channels', slug: 'channels' },
                { label: 'Connections', slug: 'connections' },
              ].map((item) => (
                <li key={item.slug}>
                  <a
                    href={formatHashRoute('docs', item.slug)}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('docs', item.slug);
                    }}
                    className="transition-colors hover:text-neutral-950 dark:hover:text-white"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
              Explore
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-neutral-600 dark:text-neutral-400">
              <li>
                <a
                  href={formatHashRoute('studio')}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('studio');
                  }}
                  className="transition-colors hover:text-neutral-950 dark:hover:text-white"
                >
                  UI Studio
                </a>
              </li>
              <li>
                <a
                  href={formatHashRoute('rest-api')}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('rest-api');
                  }}
                  className="transition-colors hover:text-neutral-950 dark:hover:text-white"
                >
                  REST API Reference
                </a>
              </li>
              <li>
                <a
                  href={formatHashRoute('cli')}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('cli');
                  }}
                  className="transition-colors hover:text-neutral-950 dark:hover:text-white"
                >
                  CLI Reference
                </a>
              </li>
              <li>
                <a
                  href={formatHashRoute('integrations')}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('integrations');
                  }}
                  className="transition-colors hover:text-neutral-950 dark:hover:text-white"
                >
                  Integrations
                </a>
              </li>
              <li>
                <a
                  href={formatHashRoute('benchmarks')}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('benchmarks');
                  }}
                  className="transition-colors hover:text-neutral-950 dark:hover:text-white"
                >
                  Benchmarks
                </a>
              </li>
              <li>
                <a
                  href={formatHashRoute('deploy')}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('deploy');
                  }}
                  className="transition-colors hover:text-neutral-950 dark:hover:text-white"
                >
                  GitHub Pages Setup
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
              Deployment
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-neutral-600 dark:text-neutral-400">
              <li>
                <a
                  href={formatHashRoute('docs', 'deploy/github-pages')}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('docs', 'deploy/github-pages');
                  }}
                  className="transition-colors hover:text-neutral-950 dark:hover:text-white"
                >
                  GitHub Actions CI/CD
                </a>
              </li>
              <li>
                <a
                  href={formatHashRoute('docs', 'deploy/self-hosting')}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('docs', 'deploy/self-hosting');
                  }}
                  className="transition-colors hover:text-neutral-950 dark:hover:text-white"
                >
                  Self-Hosting Guide
                </a>
              </li>
              <li>
                <a
                  href="https://udr.dev"
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-neutral-950 dark:hover:text-white"
                >
                  Reference: udr.dev
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-neutral-200/80 pt-8 sm:flex-row sm:items-center dark:border-neutral-800/80">
          <div className="flex items-center gap-3 text-xs text-neutral-500 dark:text-neutral-400">
            <UdrLogo className="h-3 w-auto text-neutral-900 dark:text-neutral-100" />
            <span aria-hidden="true">·</span>
            <span>Unified Document Representation — Interactive portal ready for GitHub Pages</span>
          </div>

          <div
            role="group"
            aria-label="Select a display theme"
            className="inline-flex items-center rounded-full border border-neutral-200 bg-white p-0.5 dark:border-neutral-800 dark:bg-[#141414]"
          >
            {(
              [
                { id: 'light', label: 'Light theme', icon: Sun },
                { id: 'dark', label: 'Dark theme', icon: Moon },
                { id: 'system', label: 'System theme', icon: Monitor },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = theme === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChangeTheme(id)}
                  aria-label={label}
                  aria-pressed={active}
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
                    active
                      ? 'bg-neutral-100 text-neutral-950 dark:bg-neutral-800 dark:text-white'
                      : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
}
