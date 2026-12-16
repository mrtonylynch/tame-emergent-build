// On-device journal encryption: AES-GCM with a PBKDF2 key from the user's passcode.
const VAULT_KEY = 'tame:vault:v1';
const ITERATIONS = 250_000;

interface Sealed { salt: string; iv: string; data: string }
type Texts = Record<string, string>;

let key: CryptoKey | null = null;
let salt: Uint8Array<ArrayBuffer> | null = null;
let cache: Texts = {};
let writing: Promise<void> = Promise.resolve();

const b64 = (b: Uint8Array) => btoa(String.fromCharCode(...b));
const unb64 = (s: string): Uint8Array<ArrayBuffer> => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function derive(passcode: string, s: Uint8Array<ArrayBuffer>): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(passcode), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: s, iterations: ITERATIONS, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'],
  );
}

async function seal(k: CryptoKey, s: Uint8Array<ArrayBuffer>, value: unknown): Promise<Sealed> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(JSON.stringify(value))));
  return { salt: b64(s), iv: b64(iv), data: b64(data) };
}

async function open<T>(k: CryptoKey, sealed: Sealed): Promise<T> {
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(sealed.iv) }, k, unb64(sealed.data));
  return JSON.parse(new TextDecoder().decode(plain)) as T;
}

function readSealed(): Sealed | null {
  try {
    const raw = localStorage.getItem(VAULT_KEY);
    return raw ? (JSON.parse(raw) as Sealed) : null;
  } catch {
    return null;
  }
}

export const vaultEnabled = () => readSealed() !== null;
export const vaultUnlocked = () => key !== null;

export async function enableVault(passcode: string, texts: Texts): Promise<void> {
  salt = crypto.getRandomValues(new Uint8Array(16));
  key = await derive(passcode, salt);
  cache = { ...texts };
  localStorage.setItem(VAULT_KEY, JSON.stringify(await seal(key, salt, cache)));
}

export async function unlockVault(passcode: string): Promise<Texts> {
  const sealed = readSealed();
  if (!sealed) return {};
  const s = unb64(sealed.salt);
  const k = await derive(passcode, s);
  let texts: Texts;
  try {
    texts = await open<Texts>(k, sealed);
  } catch {
    throw new Error('That passcode does not match.');
  }
  key = k;
  salt = s;
  cache = texts;
  return texts;
}

export function lockVault(): void {
  key = null;
  cache = {};
}

export function disableVault(): void {
  key = null;
  salt = null;
  cache = {};
  localStorage.removeItem(VAULT_KEY);
}

// Called on every save while the lock is on: keeps known text for entries whose text is blank in memory.
export function persistTexts(entries: { id: string; text: string }[]): void {
  if (!key || !salt) return;
  const next: Texts = {};
  for (const e of entries) next[e.id] = e.text || cache[e.id] || '';
  cache = next;
  const k = key;
  const s = salt;
  writing = writing.then(async () => {
    localStorage.setItem(VAULT_KEY, JSON.stringify(await seal(k, s, next)));
  }).catch(() => {});
}

export async function makeBackup(passcode: string, payload: unknown): Promise<string> {
  const s = crypto.getRandomValues(new Uint8Array(16));
  const sealed = await seal(await derive(passcode, s), s, payload);
  return JSON.stringify({ app: 'tame-journal-backup', version: 1, ...sealed });
}

export async function readBackup<T>(fileText: string, passcode: string): Promise<T> {
  let sealed: Sealed & { app?: string };
  try {
    sealed = JSON.parse(fileText);
  } catch {
    throw new Error('That file is not a Tame journal backup.');
  }
  if (sealed.app !== 'tame-journal-backup') throw new Error('That file is not a Tame journal backup.');
  try {
    return await open<T>(await derive(passcode, unb64(sealed.salt)), sealed);
  } catch {
    throw new Error('That passcode does not open this backup.');
  }
}
