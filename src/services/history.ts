import type { FortuneResult, HistoryEntry } from '../types';
import { backupRaw, KEYS, readJson, writeJson, type KeyValueStore } from './storage';
import { isObject, isResult } from './validation';

export const HISTORY_LIMIT = 200;

export interface HistoryState { entries: HistoryEntry[]; warning: string | null }

const isEntry = (v: unknown): v is HistoryEntry =>
  isObject(v) && typeof v.id === 'string' && typeof v.savedAt === 'string'
  && (v.question === undefined || typeof v.question === 'string') && isResult(v.result);

export function loadHistory(store: KeyValueStore | null): HistoryState {
  const { status, value } = readJson(store, KEYS.history);
  if (status === 'unavailable') return { entries: [], warning: 'Trình duyệt không cho lưu dữ liệu, nên lịch sử không được giữ lại.' };
  if (status === 'empty') return { entries: [], warning: null };
  if (status === 'corrupt' || !Array.isArray(value)) {
    backupRaw(store, KEYS.history);
    return { entries: [], warning: 'Dữ liệu lịch sử bị hỏng. Một bản sao đã được giữ lại trên thiết bị.' };
  }
  const entries = value.filter(isEntry);
  if (entries.length === value.length) return { entries, warning: null };
  backupRaw(store, KEYS.history);
  return { entries, warning: `Đã bỏ qua ${value.length - entries.length} bản ghi sai cấu trúc (bản gốc được sao lưu).` };
}

export function addEntry(store: KeyValueStore | null, result: FortuneResult, question: string | undefined, id: string, now = new Date()): { ok: boolean; message: string } {
  const { entries } = loadHistory(store);
  if (entries.some((e) => e.result.fortuneId === result.fortuneId && e.result.drawnAt === result.drawnAt)) {
    return { ok: true, message: 'Kết quả này đã có trong lịch sử.' };
  }
  if (entries.length >= HISTORY_LIMIT) return { ok: false, message: `Lịch sử đã đủ ${HISTORY_LIMIT} mục. Hãy xóa bớt trước khi lưu.` };
  const q = question?.trim();
  const entry: HistoryEntry = { id, savedAt: now.toISOString(), result, ...(q ? { question: q } : {}) };
  return writeJson(store, KEYS.history, [entry, ...entries])
    ? { ok: true, message: 'Đã lưu vào lịch sử trên thiết bị này.' }
    : { ok: false, message: 'Không lưu được. Bộ nhớ trình duyệt đầy hoặc bị chặn.' };
}

export function removeEntry(store: KeyValueStore | null, id: string): boolean {
  return writeJson(store, KEYS.history, loadHistory(store).entries.filter((e) => e.id !== id));
}

export function clearHistory(store: KeyValueStore | null): boolean {
  try { store?.removeItem(KEYS.history); store?.removeItem(`${KEYS.history}:backup`); return !!store; } catch { return false; }
}
