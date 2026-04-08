import { useMemo, useState, type FormEvent } from 'react';
import { LockKeyhole, Mail, Save } from 'lucide-react';
import { useMailAccounts } from '../hooks/useMailAccounts';
import { useSendLogs } from '../hooks/useSendLogs';
import { getDefault163AccountInput } from '../lib/mail';
import { isDesktopRuntime } from '../lib/desktop';
import type { MailAccountInput } from '../types/mail';

export function SettingsPage() {
  const desktopReady = isDesktopRuntime();
  const { accounts, isLoading, error, save } = useMailAccounts();
  const { logs, isLoading: logsLoading, error: logsError } = useSendLogs();
  const [form, setForm] = useState<MailAccountInput>(getDefault163AccountInput());
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const defaultAccount = useMemo(
    () => accounts.find((account) => account.isDefault) ?? accounts[0] ?? null,
    [accounts],
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setSaveMessage(null);
    try {
      await save(null, form);
      setSaveMessage('163 SMTP account saved.');
      setForm(getDefault163AccountInput());
    } catch (saveError) {
      setSaveMessage(saveError instanceof Error ? saveError.message : 'Failed to save mail account.');
    } finally {
      setIsSaving(false);
    }
  };

  const updateField = <K extends keyof MailAccountInput>(key: K, value: MailAccountInput[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  return (
    <div className="flex-1 overflow-y-auto px-8 py-8 md:px-12">
      <div className="mx-auto w-full max-w-7xl space-y-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-400">Settings</p>
          <h1 className="mt-3 text-4xl font-serif font-medium tracking-tight text-stone-900">Mail accounts and sending</h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-stone-500">
            Configure your 163 mailbox with SMTP authorization code login. Authorization codes are encrypted in the desktop runtime before storage.
          </p>
        </div>

        {!desktopReady && (
          <div className="rounded-[2rem] border border-amber-200 bg-amber-50 px-6 py-5 text-sm leading-7 text-amber-800">
            Web mode can preview the settings UI, but actual account storage and SMTP sending require the Electron desktop runtime.
          </div>
        )}

        <div className="grid gap-8 xl:grid-cols-[1.05fr_0.95fr]">
          <section className="rounded-[2rem] border border-stone-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/10">
                <Mail className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-400">163 SMTP</p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight text-stone-900">Add mailbox account</h2>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="space-y-2">
                <span className="text-sm font-medium text-stone-600">163 Email</span>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(event) => updateField('email', event.target.value)}
                  placeholder="yourname@163.com"
                  className="w-full rounded-2xl border border-stone-200 px-4 py-3 outline-none transition-colors focus:border-accent"
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm font-medium text-stone-600">Display Name</span>
                <input
                  value={form.displayName}
                  onChange={(event) => updateField('displayName', event.target.value)}
                  placeholder="Your Name"
                  className="w-full rounded-2xl border border-stone-200 px-4 py-3 outline-none transition-colors focus:border-accent"
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm font-medium text-stone-600">SMTP Host</span>
                <input
                  value={form.smtpHost}
                  onChange={(event) => updateField('smtpHost', event.target.value)}
                  className="w-full rounded-2xl border border-stone-200 px-4 py-3 outline-none transition-colors focus:border-accent"
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm font-medium text-stone-600">Port</span>
                <input
                  type="number"
                  value={form.smtpPort}
                  onChange={(event) => updateField('smtpPort', Number(event.target.value))}
                  className="w-full rounded-2xl border border-stone-200 px-4 py-3 outline-none transition-colors focus:border-accent"
                />
              </label>

              <label className="space-y-2 md:col-span-2">
                <span className="text-sm font-medium text-stone-600">SMTP Authorization Code</span>
                <input
                  type="password"
                  required
                  value={form.authorizationCode}
                  onChange={(event) => updateField('authorizationCode', event.target.value)}
                  placeholder="Enter the authorization code generated by 163 Mail"
                  className="w-full rounded-2xl border border-stone-200 px-4 py-3 outline-none transition-colors focus:border-accent"
                />
              </label>

              <label className="flex items-center gap-3 md:col-span-2">
                <input
                  type="checkbox"
                  checked={form.secure}
                  onChange={(event) => updateField('secure', event.target.checked)}
                  className="h-4 w-4 rounded border-stone-300 text-accent focus:ring-accent"
                />
                <span className="text-sm text-stone-600">Use SSL/TLS secure SMTP connection</span>
              </label>

              <label className="flex items-center gap-3 md:col-span-2">
                <input
                  type="checkbox"
                  checked={form.isDefault}
                  onChange={(event) => updateField('isDefault', event.target.checked)}
                  className="h-4 w-4 rounded border-stone-300 text-accent focus:ring-accent"
                />
                <span className="text-sm text-stone-600">Set as default sending account</span>
              </label>

              <div className="md:col-span-2 rounded-[1.5rem] bg-stone-50 px-4 py-4 text-sm leading-7 text-stone-600">
                Recommended 163 defaults: `smtp.163.com`, port `465`, secure connection enabled. Use the SMTP authorization code, not your mailbox login password.
              </div>

              {(error || saveMessage) && (
                <div className={`md:col-span-2 rounded-[1.5rem] px-4 py-4 text-sm ${error ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>
                  {error || saveMessage}
                </div>
              )}

              <div className="md:col-span-2 flex justify-end">
                <button
                  type="submit"
                  disabled={!desktopReady || isSaving}
                  className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  <span>{isSaving ? 'Saving...' : 'Save account'}</span>
                </button>
              </div>
            </form>
          </section>

          <div className="space-y-8">
            <section className="rounded-[2rem] border border-stone-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-stone-100">
                  <LockKeyhole className="h-5 w-5 text-stone-700" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-400">Accounts</p>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight text-stone-900">Configured senders</h2>
                </div>
              </div>

              {isLoading ? (
                <p className="mt-4 text-sm text-stone-400">Loading accounts...</p>
              ) : accounts.length === 0 ? (
                <p className="mt-4 text-sm leading-7 text-stone-500">No mail accounts saved yet.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {accounts.map((account) => (
                    <div key={account.id} className="rounded-[1.5rem] border border-stone-200 bg-stone-50 px-4 py-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-stone-900">{account.email}</p>
                          <p className="mt-1 text-xs uppercase tracking-[0.18em] text-stone-400">
                            {account.displayName || 'No display name'} · {account.smtpHost}:{account.smtpPort}
                          </p>
                        </div>
                        {account.isDefault && (
                          <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-700">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="mt-3 text-sm text-stone-500">Stored auth code hint: {account.authCodeHint || 'Hidden'}</p>
                    </div>
                  ))}
                </div>
              )}

              {defaultAccount && (
                <div className="mt-5 rounded-[1.5rem] bg-accent/5 px-4 py-4 text-sm leading-7 text-stone-600">
                  Current default sender: <span className="font-semibold text-stone-900">{defaultAccount.email}</span>
                </div>
              )}
            </section>

            <section className="rounded-[2rem] border border-stone-200 bg-white p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-400">Send Logs</p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-stone-900">Recent outcomes</h2>
              {logsError && <p className="mt-4 text-sm text-rose-700">{logsError}</p>}
              {logsLoading ? (
                <p className="mt-4 text-sm text-stone-400">Loading send logs...</p>
              ) : logs.length === 0 ? (
                <p className="mt-4 text-sm leading-7 text-stone-500">No send attempts recorded yet.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {logs.slice(0, 8).map((log) => (
                    <div key={log.id} className="rounded-[1.5rem] border border-stone-200 px-4 py-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-stone-900">{log.to}</p>
                        <span className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] ${log.status === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                          {log.status}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-stone-500">{log.subject}</p>
                      {log.errorMessage && <p className="mt-2 text-sm text-rose-700">{log.errorMessage}</p>}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
