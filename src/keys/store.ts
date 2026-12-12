/**
 * BYOK credential store: memory by default; optional localStorage with explicit opt-in.
 * Never logs or exports key values.
 */

const STORAGE_KEY = 'seedcheck.keys.v1';
const OPT_IN_KEY = 'seedcheck.keys.persist';

export interface ApiKeys {
  scopusApiKey: string;
  scopusInstToken: string;
  wosApiKey: string;
  proxyUrl: string;
}

const emptyKeys = (): ApiKeys => ({
  scopusApiKey: '',
  scopusInstToken: '',
  wosApiKey: '',
  proxyUrl: '',
});

let memory: ApiKeys = emptyKeys();

function readPersisted(): ApiKeys | null {
  try {
    if (localStorage.getItem(OPT_IN_KEY) !== '1') return null;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ApiKeys>;
    return {
      scopusApiKey: String(parsed.scopusApiKey ?? ''),
      scopusInstToken: String(parsed.scopusInstToken ?? ''),
      wosApiKey: String(parsed.wosApiKey ?? ''),
      proxyUrl: String(parsed.proxyUrl ?? ''),
    };
  } catch {
    return null;
  }
}

export function loadKeys(): ApiKeys {
  const persisted = readPersisted();
  if (persisted) memory = persisted;
  return { ...memory };
}

export function getKeys(): ApiKeys {
  return { ...memory };
}

export function setKeys(partial: Partial<ApiKeys>, persist: boolean): ApiKeys {
  memory = { ...memory, ...partial };
  if (persist) {
    localStorage.setItem(OPT_IN_KEY, '1');
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
  } else {
    localStorage.removeItem(OPT_IN_KEY);
    localStorage.removeItem(STORAGE_KEY);
  }
  return { ...memory };
}

export function clearKeys(): void {
  memory = emptyKeys();
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(OPT_IN_KEY);
}

export function isPersistEnabled(): boolean {
  try {
    return localStorage.getItem(OPT_IN_KEY) === '1';
  } catch {
    return false;
  }
}
