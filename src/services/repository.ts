/** Kho quẻ = dữ liệu gốc (chỉ đọc) + lớp chỉnh sửa của người dùng. */
import type { Fortune } from '../types';
import seedJson from '../data/fortunes.json';
import { backupRaw, KEYS, readJson, writeJson, type KeyValueStore } from './storage';
import { fortuneErrors, isObject, validateDataset } from './validation';

export const SEED = seedJson as unknown as Fortune[];
const seedById = new Map(SEED.map((f) => [f.id, f]));

export interface Overlay { upserts: Fortune[]; deleted: string[] }
export const emptyOverlay = (): Overlay => ({ upserts: [], deleted: [] });

export function loadOverlay(store: KeyValueStore | null): { overlay: Overlay; warning: string | null } {
  const { status, value } = readJson(store, KEYS.data);
  if (status === 'empty' || status === 'unavailable') return { overlay: emptyOverlay(), warning: null };
  if (status === 'corrupt' || !isObject(value) || !Array.isArray(value.upserts) || !Array.isArray(value.deleted)) {
    backupRaw(store, KEYS.data);
    return { overlay: emptyOverlay(), warning: 'Dữ liệu quẻ tự thêm bị hỏng nên đang dùng bộ quẻ gốc (bản hỏng được sao lưu).' };
  }
  const upserts = value.upserts.filter((f): f is Fortune => fortuneErrors(f).length === 0);
  const dropped = value.upserts.length - upserts.length;
  if (dropped) backupRaw(store, KEYS.data);
  return {
    overlay: { upserts, deleted: value.deleted.filter((d): d is string => typeof d === 'string') },
    warning: dropped ? `Đã bỏ qua ${dropped} quẻ tự thêm sai cấu trúc.` : null,
  };
}

export function mergeFortunes(overlay: Overlay, seed: readonly Fortune[] = SEED): Fortune[] {
  const map = new Map(seed.map((f) => [f.id, f]));
  overlay.upserts.forEach((f) => map.set(f.id, f));
  overlay.deleted.forEach((id) => map.delete(id));
  return [...map.values()];
}

/**
 * Câu thơ, vị trí và nguồn của quẻ gốc không được sửa.
 * Quẻ người dùng không được mang nhãn "doi-chieu-so".
 */
export function protect(f: Fortune): Fortune {
  const base = seedById.get(f.id);
  if (base) return { ...f, poem: base.poem, startLine: base.startLine, endLine: base.endLine, source: base.source, verificationStatus: base.verificationStatus };
  return f.verificationStatus === 'doi-chieu-so' ? { ...f, verificationStatus: 'chua-xac-minh' } : f;
}

export function upsert(overlay: Overlay, items: readonly Fortune[]): Overlay {
  const map = new Map(overlay.upserts.map((f) => [f.id, f]));
  items.forEach((f) => map.set(f.id, protect(f)));
  const ids = new Set(items.map((f) => f.id));
  return { upserts: [...map.values()], deleted: overlay.deleted.filter((d) => !ids.has(d)) };
}

export function remove(overlay: Overlay, id: string): Overlay {
  return { upserts: overlay.upserts.filter((f) => f.id !== id), deleted: seedById.has(id) ? [...new Set([...overlay.deleted, id])] : overlay.deleted };
}

export function parseImport(json: string): { valid: Fortune[]; errors: string[] } {
  let data: unknown;
  try { data = JSON.parse(json); } catch { return { valid: [], errors: ['JSON bị hỏng: không đọc được cú pháp.'] }; }
  return validateDataset(data);
}

export const saveOverlay = (store: KeyValueStore | null, o: Overlay) => writeJson(store, KEYS.data, o);
