import { useState, type FormEvent } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { Button } from '../ui';
import { useJournalVault } from '../../context/JournalVault';
import { SetPasscodeForm } from './JournalPrivacy';

const PROMPT_KEY = 'tame:lock-prompt-dismissed';

export function UnlockForm() {
  const vault = useJournalVault();
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await vault.unlock(pass);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not unlock.');
    }
    setBusy(false);
  };
  return (
    <form onSubmit={submit} className="mt-4 rounded-xl border border-line bg-canvas px-4 py-5 text-center" data-testid="journal-unlock-form">
      <Lock size={20} className="mx-auto text-sage-600" />
      <p className="mt-2 text-sm font-semibold text-ink">Your journal is locked</p>
      <p className="mt-0.5 text-xs text-ink-soft">Enter your passcode to read and write.</p>
      <div className="mx-auto mt-3 flex max-w-xs gap-2">
        <input data-testid="journal-unlock-input" type="password" value={pass} autoComplete="current-password"
          onChange={(e) => { setPass(e.target.value); setError(''); }} placeholder="Passcode"
          className="w-full rounded-lg border border-line bg-card px-3 py-2 text-sm text-ink focus:border-sage-300 focus:outline-none" />
        <Button type="submit" size="sm" disabled={!pass || busy}>{busy ? 'Opening…' : 'Unlock'}</Button>
      </div>
      {error && <p className="mt-2 text-xs font-medium text-clay-700" data-testid="journal-unlock-error">{error}</p>}
    </form>
  );
}

export function LockSuggestion() {
  const vault = useJournalVault();
  const [hidden, setHidden] = useState(() => localStorage.getItem(PROMPT_KEY) === '1');
  const [setting, setSetting] = useState(false);
  if (vault.enabled || hidden) return null;
  const dismiss = () => { localStorage.setItem(PROMPT_KEY, '1'); setHidden(true); };
  return (
    <div className="mt-4 rounded-xl border border-sage-100 bg-card px-4 py-3" data-testid="journal-lock-suggestion">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-sm text-ink">
          <ShieldCheck size={15} className="text-sage-600" /> Lock your journal with a passcode so it is stored scrambled.
        </p>
        {!setting && (
          <div className="flex gap-2">
            <Button size="sm" variant="quiet" data-testid="journal-lock-setup" onClick={() => setSetting(true)}>Set a passcode</Button>
            <Button size="sm" variant="ghost" data-testid="journal-lock-skip" onClick={dismiss}>Not now</Button>
          </div>
        )}
      </div>
      {setting && <div className="mt-3"><SetPasscodeForm onDone={dismiss} /></div>}
    </div>
  );
}
