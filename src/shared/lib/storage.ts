export type StorageResult<T> =
  | { ok: true; value: T | null }
  | { ok: false; error: string; value: null };

function isBrowser() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function readJson<T>(key: string): StorageResult<T> {
  if (!isBrowser()) return { ok: true, value: null };
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return { ok: true, value: null };
    return { ok: true, value: JSON.parse(raw) as T };
  } catch {
    return { ok: false, value: null, error: `Не удалось прочитать "${key}" из localStorage` };
  }
}

export function writeJson<T>(key: string, value: T): StorageResult<true> {
  if (!isBrowser()) return { ok: true, value: true };
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return { ok: true, value: true };
  } catch {
    return { ok: false, value: null, error: `Не удалось сохранить "${key}" в localStorage` };
  }
}

export function readString(key: string): StorageResult<string> {
  if (!isBrowser()) return { ok: true, value: null };
  try {
    const raw = window.localStorage.getItem(key);
    return { ok: true, value: raw };
  } catch {
    return { ok: false, value: null, error: `Не удалось прочитать "${key}" из localStorage` };
  }
}

export function writeString(key: string, value: string): StorageResult<true> {
  if (!isBrowser()) return { ok: true, value: true };
  try {
    window.localStorage.setItem(key, value);
    return { ok: true, value: true };
  } catch {
    return { ok: false, value: null, error: `Не удалось сохранить "${key}" в localStorage` };
  }
}

