import { describe, expect, it } from 'vitest';
import { drawFortune, eligibleFortunes, MAX_QUESTION, pickIndex, secureRandom } from '../algorithms/fortuneEngine';
import { TOPICS } from '../data/topics';
import { SEED } from '../services/repository';
import type { Fortune } from '../types';

const q = (id: string, extra: Partial<Fortune> = {}): Fortune => ({ ...SEED[0]!, id, code: id, categories: ['hoc-tap'], reflection: { 'hoc-tap': 'x' }, ...extra });
const draw = (fortunes: Fortune[], history: string[] = [], random = () => 0, question = '', topicId = 'hoc-tap') =>
  drawFortune({ topicId, question, fortunes, history, random });

describe('kiểm tra đầu vào', () => {
  it('từ chối chủ đề không tồn tại', () => expect(draw([q('a')], [], () => 0, '', 'khong-co')).toEqual({ ok: false, error: 'CHU_DE_KHONG_HOP_LE' }));
  it('từ chối câu hỏi quá dài', () => expect(draw([q('a')], [], () => 0, 'a'.repeat(MAX_QUESTION + 1))).toEqual({ ok: false, error: 'CAU_HOI_QUA_DAI' }));
  it('chấp nhận câu hỏi đúng giới hạn', () => expect(draw([q('a')], [], () => 0, 'a'.repeat(MAX_QUESTION)).ok).toBe(true));
});

describe('lọc và chọn', () => {
  it('lọc theo chủ đề và bỏ quẻ chưa xác minh', () => {
    const data = [q('a'), q('b', { categories: ['gia-dinh'] }), q('c', { verificationStatus: 'chua-xac-minh' })];
    expect(eligibleFortunes(data, 'hoc-tap').map((f) => f.id)).toEqual(['a']);
  });
  it('danh sách rỗng trả lỗi, không trả undefined', () => expect(draw([])).toEqual({ ok: false, error: 'KHONG_CO_QUE' }));
  it('một quẻ: vẫn chọn dù vừa xuất hiện', () => {
    const out = draw([q('a')], ['a']);
    expect(out.ok && out.result.fortuneId).toBe('a');
  });
  it('nhiều quẻ: không lặp quẻ ngay trước', () => {
    const data = [q('a'), q('b'), q('c')];
    for (let i = 0; i < 100; i++) {
      const out = draw(data, ['b'], () => i / 100);
      expect(out.ok && out.result.fortuneId !== 'b').toBe(true);
    }
  });
  it('chỉ số luôn trong giới hạn, kể cả nguồn ngẫu nhiên sai', () => {
    for (const r of [0, 0.5, 0.999999, 1, 2, -1, NaN, Infinity]) {
      const i = pickIndex(3, () => r);
      expect(i >= 0 && i < 3).toBe(true);
    }
    for (let i = 0; i < 1000; i++) { const r = secureRandom(); expect(r >= 0 && r < 1).toBe(true); }
  });
  it('mọi quẻ có cơ hội như nhau với nguồn ngẫu nhiên trải đều', () => {
    const data = [q('a'), q('b'), q('c'), q('d')];
    const count: Record<string, number> = {};
    for (let i = 0; i < 400; i++) { const o = draw(data, [], () => i / 400); if (o.ok) count[o.result.fortuneId] = (count[o.result.fortuneId] ?? 0) + 1; }
    expect(count).toEqual({ a: 100, b: 100, c: 100, d: 100 });
  });
  it('kết quả giữ nguyên câu thơ, nguồn, thời điểm', () => {
    const out = drawFortune({ topicId: 'hoc-tap', question: '', fortunes: [q('a')], history: [], random: () => 0, now: () => new Date('2026-12-22T00:00:00Z') });
    expect(out.ok && out.result.poem).toEqual(SEED[0]!.poem);
    expect(out.ok && out.result.source).toBe(SEED[0]!.source);
    expect(out.ok && out.result.drawnAt).toBe('2026-12-22T00:00:00.000Z');
  });
  it('mọi chủ đề của dữ liệu gốc đều gieo được', () => {
    for (const t of TOPICS) expect(drawFortune({ topicId: t.id, question: '', fortunes: SEED, history: [] }).ok).toBe(true);
  });
});
