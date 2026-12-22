/** Thuật toán gieo quẻ. Không phụ thuộc React, DOM hay localStorage. */
import type { Fortune, FortuneResult, TopicId } from '../types';
import { isTopicId } from '../data/topics';

export const MAX_QUESTION = 200;

/** Trả về số trong [0, 1). */
export type Random = () => number;

export const secureRandom: Random = () => {
  const c = globalThis.crypto;
  if (!c?.getRandomValues) return Math.random();
  const a = new Uint32Array(1);
  c.getRandomValues(a);
  return a[0]! / 0x1_0000_0000;
};

export type DrawError = 'CHU_DE_KHONG_HOP_LE' | 'CAU_HOI_QUA_DAI' | 'KHONG_CO_QUE';

export const ERROR_TEXT: Record<DrawError, string> = {
  CHU_DE_KHONG_HOP_LE: 'Chủ đề không tồn tại. Hãy chọn lại chủ đề.',
  CAU_HOI_QUA_DAI: `Câu hỏi dài quá ${MAX_QUESTION} ký tự. Hãy viết gọn lại.`,
  KHONG_CO_QUE: 'Chủ đề này chưa có quẻ nào đã xác minh. Hãy chọn chủ đề khác hoặc bổ sung quẻ trong Thư viện.',
};

export interface DrawInput {
  topicId: string;
  question: string;
  fortunes: readonly Fortune[];
  /** Mã (id) các quẻ đã gieo, mới nhất đứng cuối. */
  history: readonly string[];
  random?: Random;
  now?: () => Date;
}

export type DrawOutput = { ok: true; result: FortuneResult } | { ok: false; error: DrawError };

export function eligibleFortunes(fortunes: readonly Fortune[], topicId: TopicId): Fortune[] {
  return fortunes.filter(
    (f) => f.categories.includes(topicId) && f.verificationStatus !== 'chua-xac-minh' && f.poem.length > 0,
  );
}

/** Chỉ số nguyên trong [0, length). Kẹp cả khi nguồn ngẫu nhiên trả giá trị sai. */
export function pickIndex(length: number, random: Random): number {
  const r = random();
  const i = Math.floor((Number.isFinite(r) ? r : 0) * length);
  return Math.min(length - 1, Math.max(0, i));
}

export function drawFortune({ topicId, question, fortunes, history, random = secureRandom, now = () => new Date() }: DrawInput): DrawOutput {
  if (!isTopicId(topicId)) return { ok: false, error: 'CHU_DE_KHONG_HOP_LE' };
  if (question.trim().length > MAX_QUESTION) return { ok: false, error: 'CAU_HOI_QUA_DAI' };

  let pool = eligibleFortunes(fortunes, topicId);
  if (pool.length === 0) return { ok: false, error: 'KHONG_CO_QUE' };

  // Tránh lặp ngay quẻ trước, chỉ khi còn quẻ khác để chọn.
  const last = history[history.length - 1];
  if (pool.length > 1) pool = pool.filter((f) => f.id !== last);

  // Mọi quẻ còn lại có xác suất như nhau; không xét quẻ "tốt" hay "xấu".
  const f = pool[pickIndex(pool.length, random)]!;
  return {
    ok: true,
    result: {
      fortuneId: f.id,
      code: f.code,
      title: f.title,
      topicId,
      poem: [...f.poem],
      startLine: f.startLine,
      endLine: f.endLine,
      context: f.literaryContext,
      meaning: f.literaryMeaning,
      message: f.reflection[topicId] ?? 'Quẻ này chưa có lời chiêm nghiệm riêng cho chủ đề đã chọn.',
      suggestion: f.suggestion,
      source: f.source,
      verificationStatus: f.verificationStatus,
      drawnAt: now().toISOString(),
    },
  };
}
