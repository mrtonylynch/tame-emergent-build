import { useRef, useState } from 'react';
import { Download, KeyRound, Lock, LockOpen, Trash2, Upload } from 'lucide-react';
import { Button, Modal } from '../ui';
import { useApp } from '../../context/AppContext';
import { useJournalVault } from '../../context/JournalVault';
import { makeBackup, readBackup } from '../../lib/vault';
import { useToast } from '../Toast';
import type { JournalEntry } from '../../lib/types';

const field = 'w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:border-sage-300 focus:outline-none';
const MIN_LEN = 4;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-line bg-canvas px-4 py-4">
      <p className="mb-2 text-sm font-semibold text-ink">{title}</p>
      {children}
    </section>
  );
}

export function SetPasscodeForm({ onDone }: { onDone?: () => void }) {
  const vault = useJournalVault();
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (a.length < MIN_LEN) return setError(`Use at least ${MIN_LEN} characters.`);
    if (a !== b) return setError('The two passcodes do not match.');
    setBusy(true);
    await vault.enable(a);
    setBusy(false);
    onDone?.();
  };
  return (
    <div className="space-y-2">
      <input data-testid="journal-passcode-new" type="password" value={a} onChange={(e) => { setA(e.target.value); setError(''); }} placeholder="New passcode" className={field} />
      <input data-testid="journal-passcode-confirm" type="password" value={b} onChange={(e) => { setB(e.target.value); setError(''); }} placeholder="Type it again" className={field} />
      <p className="text-xs leading-relaxed text-ink-soft">
        A forgotten passcode cannot be recovered — not even by Tame. Download an encrypted backup to be safe.
      </p>
      {error && <p className="text-xs font-medium text-clay-700" data-testid="journal-passcode-error">{error}</p>}
      <Button size="sm" disabled={busy || !a} onClick={submit}><KeyRound size={14} /> {busy ? 'Locking…' : 'Lock my journal'}</Button>
    </div>
  );
}

function BackupSection() {
  const { state, updateJournal } = useApp();
  const toast = useToast();
  const [pass, setPass] = useState('');
  const [restorePass, setRestorePass] = useState('');
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const download = async () => {
    if (pass.length < MIN_LEN) return setError(`Use a passcode of at least ${MIN_LEN} characters for the backup.`);
    const file = await makeBackup(pass, { entries: state.journal });
    const url = URL.createObjectURL(new Blob([file], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `tame-journal-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setPass('');
    toast('Encrypted backup downloaded');
  };

  const restore = async (f: File) => {
    setError('');
    try {
      const { entries } = await readBackup<{ entries: JournalEntry[] }>(await f.text(), restorePass);
      let added = 0;
      updateJournal((all) => {
        const ids = new Set(all.map((e) => e.id));
        const fresh = entries.filter((e) => !ids.has(e.id));
        added = fresh.length;
        return [...all, ...fresh].sort((x, y) => (x.date < y.date ? 1 : -1));
      });
      setRestorePass('');
      toast(added ? `Restored ${added} entries` : 'Backup restored — nothing new to add');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not restore that file.');
    }
  };

  return (
    <Section title="Private backup">
      <p className="mb-2 text-xs leading-relaxed text-ink-soft">The file is encrypted with the passcode you choose here. Keep both safe to restore on another device.</p>
      <div className="flex flex-wrap gap-2">
        <input data-testid="journal-backup-passcode" type="password" value={pass} onChange={(e) => { setPass(e.target.value); setError(''); }} placeholder="Backup passcode" className={`${field} max-w-[220px]`} />
        <Button size="sm" variant="secondary" onClick={download} disabled={!pass}><Download size={14} /> Download backup</Button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <input data-testid="journal-restore-passcode" type="password" value={restorePass} onChange={(e) => { setRestorePass(e.target.value); setError(''); }} placeholder="Backup passcode" className={`${field} max-w-[220px]`} />
        <Button size="sm" variant="secondary" disabled={!restorePass} onClick={() => fileRef.current?.click()}><Upload size={14} /> Restore a backup</Button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" data-testid="journal-restore-file"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) void restore(f); e.target.value = ''; }} />
      </div>
      {error && <p className="mt-2 text-xs font-medium text-clay-700" data-testid="journal-backup-error">{error}</p>}
    </Section>
  );
}

function DeleteAll({ onDone }: { onDone: () => void }) {
  const { updateJournal, state } = useApp();
  const [confirm, setConfirm] = useState(false);
  return (
    <Section title="Delete journal">
      {!confirm ? (
        <Button size="sm" variant="secondary" disabled={!state.journal.length} onClick={() => setConfirm(true)} >
          <Trash2 size={14} /> Delete every entry
        </Button>
      ) : (
        <div className="space-y-2">
          <p className="text-sm text-ink">This permanently removes all {state.journal.length} entries from this device. It cannot be undone.</p>
          <div className="flex gap-2">
            <Button size="sm" data-testid="journal-delete-all-confirm" onClick={() => { updateJournal(() => []); setConfirm(false); onDone(); }}>Yes, delete everything</Button>
            <Button size="sm" variant="ghost" onClick={() => setConfirm(false)}>Keep my journal</Button>
          </div>
        </div>
      )}
    </Section>
  );
}

export function JournalPrivacy({ open, onClose }: { open: boolean; onClose: () => void }) {
  const vault = useJournalVault();
  return (
    <Modal open={open} onClose={onClose} title="Journal privacy" subtitle="Only you can read this. It stays on this device. Not even Tame can see it.">
      <div className="space-y-3">
        <Section title={vault.enabled ? 'Passcode lock is on' : 'Lock with a passcode'}>
          {!vault.enabled && <SetPasscodeForm />}
          {vault.enabled && (
            <div className="flex flex-wrap gap-2">
              {vault.unlocked && <Button size="sm" variant="secondary" onClick={() => { vault.lock(); onClose(); }}><Lock size={14} /> Lock now</Button>}
              {vault.unlocked ? (
                <Button size="sm" variant="ghost" data-testid="journal-lock-disable" onClick={vault.disable}><LockOpen size={14} /> Turn off lock</Button>
              ) : (
                <p className="text-xs text-ink-soft">Unlock your journal to change the lock.</p>
              )}
            </div>
          )}
        </Section>
        {(!vault.enabled || vault.unlocked) && <BackupSection />}
        {(!vault.enabled || vault.unlocked) && <DeleteAll onDone={onClose} />}
      </div>
    </Modal>
  );
}
