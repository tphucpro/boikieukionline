/** Lớp lưu trữ an toàn. Có thể thay bằng backend sau này mà không đổi giao diện. */
export interface KeyValueStore { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }

export function getStore(kind: 'local' | 'session' = 'local'): KeyValueStore | null {
  try {
    const s = kind === 'local' ? globalThis.localStorage : globalThis.sessionStorage;
    s.setItem('kieuky:probe', '1');
    s.removeItem('kieuky:probe');
    return s;
  } catch {
    return null;
  }
}

export type ReadStatus = 'ok' | 'empty' | 'corrupt' | 'unavailable';

export function readJson(store: KeyValueStore | null, key: string): { status: ReadStatus; value: unknown } {
  if (!store) return { status: 'unavailable', value: undefined };
  try {
    const raw = store.getItem(key);
    if (raw === null) return { status: 'empty', value: undefined };
    return { status: 'ok', value: JSON.parse(raw) };
  } catch {
    return { status: 'corrupt', value: undefined };
  }
}

export function writeJson(store: KeyValueStore | null, key: string, value: unknown): boolean {
  if (!store) return false;
  try {
    store.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** Trước khi ghi đè dữ liệu hỏng, giữ lại một bản sao để không mất dữ liệu. */
export function backupRaw(store: KeyValueStore | null, key: string): void {
  try {
    const raw = store?.getItem(key);
    if (store && raw != null) store.setItem(`${key}:backup`, raw);
  } catch { /* không đủ chỗ: bỏ qua */ }
}

export const KEYS = { history: 'kieuky:history:v1', data: 'kieuky:data:v1', settings: 'kieuky:settings:v1', session: 'kieuky:session:v1' } as const;
