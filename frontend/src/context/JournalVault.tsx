import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useApp } from './AppContext';
import { disableVault, enableVault, lockVault, unlockVault, vaultEnabled, vaultUnlocked } from '../lib/vault';
import { saveState } from '../services/storage';

const AUTO_LOCK_MS = 5 * 60 * 1000;

interface VaultValue {
  enabled: boolean;
  unlocked: boolean;
  enable: (passcode: string) => Promise<void>;
  unlock: (passcode: string) => Promise<void>;
  lock: () => void;
  disable: () => void;
}

const VaultContext = createContext<VaultValue | null>(null);

export function JournalVaultProvider({ children }: { children: ReactNode }) {
  const { state, updateJournal } = useApp();
  const [enabled, setEnabled] = useState(vaultEnabled);
  const [unlocked, setUnlocked] = useState(vaultUnlocked);
  const stateRef = useRef(state);
  stateRef.current = state;

  const lock = useCallback(() => {
    if (!vaultEnabled()) return;
    lockVault();
    setUnlocked(false);
    updateJournal((entries) => entries.map((e) => ({ ...e, text: '' })));
  }, [updateJournal]);

  const enable = useCallback(async (passcode: string) => {
    const texts = Object.fromEntries(stateRef.current.journal.map((e) => [e.id, e.text]));
    await enableVault(passcode, texts);
    saveState(stateRef.current);
    setEnabled(true);
    setUnlocked(true);
  }, []);

  const unlock = useCallback(async (passcode: string) => {
    const texts = await unlockVault(passcode);
    updateJournal((entries) => entries.map((e) => ({ ...e, text: texts[e.id] ?? e.text })));
    setUnlocked(true);
  }, [updateJournal]);

  const disable = useCallback(() => {
    disableVault();
    saveState(stateRef.current);
    setEnabled(false);
    setUnlocked(false);
  }, []);

  useEffect(() => {
    let hiddenAt = 0;
    let timer = 0;
    const onVisibility = () => {
      if (document.hidden) {
        hiddenAt = Date.now();
        timer = window.setTimeout(lock, AUTO_LOCK_MS);
      } else {
        window.clearTimeout(timer);
        if (hiddenAt && Date.now() - hiddenAt >= AUTO_LOCK_MS) lock();
        hiddenAt = 0;
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.clearTimeout(timer);
    };
  }, [lock]);

  const value = useMemo(() => ({ enabled, unlocked, enable, unlock, lock, disable }), [enabled, unlocked, enable, unlock, lock, disable]);
  return <VaultContext.Provider value={value}>{children}</VaultContext.Provider>;
}

export function useJournalVault(): VaultValue {
  const ctx = useContext(VaultContext);
  if (!ctx) throw new Error('useJournalVault must be used inside JournalVaultProvider');
  return ctx;
}
