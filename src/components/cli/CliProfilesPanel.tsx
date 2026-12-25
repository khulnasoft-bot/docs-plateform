import { FormEvent, useState } from 'react';
import { Check, KeyRound, Plus, Trash2 } from 'lucide-react';
import { CliWorkspaceState } from '../../utils/cliEngine';

interface CliProfilesPanelProps {
  state: CliWorkspaceState;
  onRunCommand: (command: string) => void;
}

export function CliProfilesPanel({ state, onRunCommand }: CliProfilesPanelProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [team, setTeam] = useState('');
  const [baseUrl, setBaseUrl] = useState('https://api.vercel.com');
  const [project, setProject] = useState('');
  const [token, setToken] = useState('');
  const [rotatingProfile, setRotatingProfile] = useState<string | null>(null);
  const [rotateValue, setRotateValue] = useState('');
  const [formError, setFormError] = useState('');

  const handleAddProfile = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-');
    if (!cleanName) {
      setFormError('Enter a profile name (letters, numbers, hyphens, or underscores).');
      return;
    }
    setFormError('');
    const parts = [`udr config add ${cleanName}`];
    if (email.trim()) parts.push(`--email ${email.trim()}`);
    if (team.trim()) parts.push(`--team ${team.trim()}`);
    if (baseUrl.trim()) parts.push(`--base-url ${baseUrl.trim()}`);
    if (project.trim()) parts.push(`--project ${project.trim()}`);
    if (token.trim()) parts.push(`--token ${token.trim()}`);
    onRunCommand(parts.join(' '));
    setName('');
    setEmail('');
    setTeam('');
    setProject('');
    setToken('');
    setBaseUrl('https://api.vercel.com');
  };

  const handleSaveToken = (profileName: string) => {
    const clean = rotateValue.trim();
    if (!clean) return;
    onRunCommand(`udr config set-token ${profileName} ${clean}`);
    setRotatingProfile(null);
    setRotateValue('');
  };

  return (
    <section className="mt-10" aria-labelledby="cli-profiles-heading">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="cli-profiles-heading"
          className="text-base font-semibold text-neutral-950 dark:text-white"
        >
          Profiles &amp; credentials
        </h2>
        <span className="font-mono text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
          Active: {state.activeProfile} · {state.profiles.length}{' '}
          {state.profiles.length === 1 ? 'profile' : 'profiles'}
        </span>
      </div>

      {/* Existing profile cards */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {state.profiles.map((profile) => {
          const isActive = profile.name === state.activeProfile;
          const isRotating = rotatingProfile === profile.name;
          return (
            <div
              key={profile.name}
              className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                isActive
                  ? 'border-neutral-900 bg-white dark:border-neutral-400 dark:bg-[#141414]'
                  : 'border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#111111]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="truncate font-mono text-sm font-semibold text-neutral-950 dark:text-white">
                      {profile.name}
                    </span>
                    {isActive && (
                      <span className="inline-flex items-center gap-1 rounded bg-neutral-950 px-1.5 py-0.5 text-[10px] font-medium text-white dark:bg-white dark:text-neutral-950">
                        <Check className="h-2.5 w-2.5" />
                        Active
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={state.profiles.length <= 1}
                    onClick={() => onRunCommand(`udr config rm ${profile.name}`)}
                    aria-label={`Remove profile ${profile.name}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-30 dark:hover:bg-neutral-800 dark:hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <dl className="mt-3 space-y-1.5 text-xs">
                  <div className="flex justify-between gap-3">
                    <dt className="text-neutral-500 dark:text-neutral-400">Account</dt>
                    <dd className="truncate font-mono text-neutral-900 dark:text-neutral-100">
                      {profile.email}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-neutral-500 dark:text-neutral-400">Team</dt>
                    <dd className="truncate font-mono text-neutral-900 dark:text-neutral-100">
                      {profile.teamSlug}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-neutral-500 dark:text-neutral-400">Project</dt>
                    <dd className="truncate font-mono text-neutral-900 dark:text-neutral-100">
                      {profile.defaultProject}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-neutral-500 dark:text-neutral-400">Base URL</dt>
                    <dd className="truncate font-mono text-neutral-900 dark:text-neutral-100">
                      {profile.baseUrl}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-neutral-500 dark:text-neutral-400">Token</dt>
                    <dd className="truncate font-mono text-neutral-700 dark:text-neutral-300">
                      {profile.tokenMask}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-4 border-t border-neutral-100 pt-3 dark:border-neutral-800/80">
                {isRotating ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      aria-label={`New token for ${profile.name}`}
                      value={rotateValue}
                      onChange={(e) => setRotateValue(e.target.value)}
                      placeholder="udr_tok_..."
                      className="h-8 flex-1 min-w-0 rounded-md border border-neutral-200 bg-neutral-50 px-2.5 font-mono text-xs text-neutral-950 focus:border-neutral-400 focus:outline-none dark:border-neutral-700 dark:bg-[#1a1a1a] dark:text-neutral-100"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveToken(profile.name)}
                      className="h-8 rounded-md bg-neutral-950 px-3 text-xs font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRotatingProfile(null);
                        setRotateValue('');
                      }}
                      className="h-8 rounded-md px-2 text-xs text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setRotatingProfile(profile.name);
                        setRotateValue('');
                      }}
                      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-50 px-2.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:border-neutral-700 dark:bg-[#1a1a1a] dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
                    >
                      <KeyRound className="h-3 w-3" />
                      <span>Rotate token</span>
                    </button>

                    {!isActive && (
                      <button
                        type="button"
                        onClick={() => onRunCommand(`udr config use ${profile.name}`)}
                        className="inline-flex h-8 items-center rounded-md bg-neutral-950 px-3 text-xs font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                      >
                        Activate
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add new profile form */}
      <form
        onSubmit={handleAddProfile}
        className="mt-4 rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-[#111111]"
      >
        <div className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-neutral-900 dark:text-neutral-100">
          <Plus className="h-3.5 w-3.5" />
          <span>Add configuration profile</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label
              htmlFor="cli-prof-name"
              className="mb-1 block text-[11px] font-medium text-neutral-600 dark:text-neutral-400"
            >
              Profile name
            </label>
            <input
              id="cli-prof-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="prod-eu"
              className="h-8 w-full rounded-md border border-neutral-200 bg-neutral-50 px-2.5 font-mono text-xs text-neutral-950 focus:border-neutral-400 focus:outline-none dark:border-neutral-700 dark:bg-[#1a1a1a] dark:text-neutral-100"
            />
          </div>
          <div>
            <label
              htmlFor="cli-prof-team"
              className="mb-1 block text-[11px] font-medium text-neutral-600 dark:text-neutral-400"
            >
              Team slug
            </label>
            <input
              id="cli-prof-team"
              type="text"
              value={team}
              onChange={(e) => setTeam(e.target.value)}
              placeholder="acme-eu"
              className="h-8 w-full rounded-md border border-neutral-200 bg-neutral-50 px-2.5 font-mono text-xs text-neutral-950 focus:border-neutral-400 focus:outline-none dark:border-neutral-700 dark:bg-[#1a1a1a] dark:text-neutral-100"
            />
          </div>
          <div>
            <label
              htmlFor="cli-prof-email"
              className="mb-1 block text-[11px] font-medium text-neutral-600 dark:text-neutral-400"
            >
              Email
            </label>
            <input
              id="cli-prof-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ops@acme.dev"
              className="h-8 w-full rounded-md border border-neutral-200 bg-neutral-50 px-2.5 font-mono text-xs text-neutral-950 focus:border-neutral-400 focus:outline-none dark:border-neutral-700 dark:bg-[#1a1a1a] dark:text-neutral-100"
            />
          </div>
          <div>
            <label
              htmlFor="cli-prof-project"
              className="mb-1 block text-[11px] font-medium text-neutral-600 dark:text-neutral-400"
            >
              Default project
            </label>
            <input
              id="cli-prof-project"
              type="text"
              value={project}
              onChange={(e) => setProject(e.target.value)}
              placeholder="udr-docs-eu"
              className="h-8 w-full rounded-md border border-neutral-200 bg-neutral-50 px-2.5 font-mono text-xs text-neutral-950 focus:border-neutral-400 focus:outline-none dark:border-neutral-700 dark:bg-[#1a1a1a] dark:text-neutral-100"
            />
          </div>
          <div>
            <label
              htmlFor="cli-prof-url"
              className="mb-1 block text-[11px] font-medium text-neutral-600 dark:text-neutral-400"
            >
              Base URL
            </label>
            <input
              id="cli-prof-url"
              type="url"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://eu.api.acme.dev"
              className="h-8 w-full rounded-md border border-neutral-200 bg-neutral-50 px-2.5 font-mono text-xs text-neutral-950 focus:border-neutral-400 focus:outline-none dark:border-neutral-700 dark:bg-[#1a1a1a] dark:text-neutral-100"
            />
          </div>
          <div>
            <label
              htmlFor="cli-prof-token"
              className="mb-1 block text-[11px] font-medium text-neutral-600 dark:text-neutral-400"
            >
              Access token (masked on save)
            </label>
            <input
              id="cli-prof-token"
              type="text"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="udr_tok_..."
              className="h-8 w-full rounded-md border border-neutral-200 bg-neutral-50 px-2.5 font-mono text-xs text-neutral-950 focus:border-neutral-400 focus:outline-none dark:border-neutral-700 dark:bg-[#1a1a1a] dark:text-neutral-100"
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          {formError ? (
            <p className="text-xs text-rose-600 dark:text-rose-400">{formError}</p>
          ) : (
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Actions execute matching <code className="font-mono">udr config</code> commands and persist locally.
            </p>
          )}
          <button
            type="submit"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-neutral-950 px-3.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Save profile</span>
          </button>
        </div>
      </form>
    </section>
  );
}
