import type { Fortune, FortuneResult, TopicId } from '../types';
import { isTopicId } from '../data/topics';

export const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const STATUSES = ['chua-xac-minh', 'doi-chieu-so', 'nguoi-dung-xac-minh'];
const lineNo = (v: unknown) => v === null || (Number.isInteger(v) && (v as number) >= 1 && (v as number) <= 3254);

/** Trả về danh sách lỗi (rỗng = hợp lệ). */
export function fortuneErrors(v: unknown): string[] {
  if (!isObject(v)) return ['Mục không phải là một đối tượng JSON.'];
  const e: string[] = [];
  for (const k of ['id', 'code', 'title', 'literaryContext', 'literaryMeaning', 'suggestion']) {
    if (!text(v[k])) e.push(`Thiếu trường bắt buộc "${k}".`);
  }
  if (typeof v.id === 'string' && !/^[A-Za-z0-9_-]{1,60}$/.test(v.id)) e.push('"id" chỉ gồm chữ không dấu, số, "-" hoặc "_".');
  if (!Array.isArray(v.poem) || v.poem.length === 0 || !v.poem.every(text)) e.push('"poem" phải là danh sách câu thơ không rỗng.');
  if (!Array.isArray(v.categories) || v.categories.length === 0 || !v.categories.every(isTopicId)) e.push('"categories" phải gồm ít nhất một chủ đề hợp lệ.');
  if (!isObject(v.reflection) || !Object.entries(v.reflection).every(([k, s]) => isTopicId(k) && text(s))) e.push('"reflection" phải là đối tượng {mã chủ đề: lời chiêm nghiệm}.');
  else if (Array.isArray(v.categories)) {
    const missing = (v.categories as TopicId[]).filter((c) => isTopicId(c) && !(v.reflection as Record<string, unknown>)[c]);
    if (missing.length) e.push(`Thiếu lời chiêm nghiệm cho chủ đề: ${missing.join(', ')}.`);
  }
  if (!lineNo(v.startLine) || !lineNo(v.endLine)) e.push('"startLine"/"endLine" phải là số câu 1–3254 hoặc null.');
  else if (typeof v.startLine === 'number' && typeof v.endLine === 'number' && v.endLine < v.startLine) e.push('"endLine" nhỏ hơn "startLine".');
  if (!STATUSES.includes(v.verificationStatus as string)) e.push('"verificationStatus" không hợp lệ.');
  if (typeof v.source !== 'string') e.push('Thiếu trường "source".');
  else if (v.verificationStatus !== 'chua-xac-minh' && !v.source.trim()) e.push('Quẻ đã xác minh bắt buộc phải ghi nguồn.');
  return e;
}

export function validateDataset(data: unknown): { valid: Fortune[]; errors: string[] } {
  if (!Array.isArray(data)) return { valid: [], errors: ['Tệp phải chứa một mảng JSON các quẻ.'] };
  if (data.length === 0) return { valid: [], errors: ['Tệp không có quẻ nào.'] };
  const valid: Fortune[] = [];
  const errors: string[] = [];
  const seen = new Set<string>();
  data.forEach((item, i) => {
    const e = fortuneErrors(item);
    const id = isObject(item) ? String(item.id) : '';
    if (!e.length && seen.has(id)) e.push(`ID trùng lặp "${id}".`);
    if (e.length) errors.push(`Mục ${i + 1}: ${e.join(' ')}`);
    else { seen.add(id); valid.push(item as unknown as Fortune); }
  });
  return { valid, errors };
}

export function isResult(v: unknown): v is FortuneResult {
  return isObject(v) && isTopicId(v.topicId)
    && ['fortuneId', 'code', 'title', 'context', 'meaning', 'message', 'suggestion', 'source', 'drawnAt', 'verificationStatus'].every((k) => typeof v[k] === 'string')
    && Array.isArray(v.poem) && v.poem.every((l) => typeof l === 'string')
    && lineNo(v.startLine) && lineNo(v.endLine);
}
