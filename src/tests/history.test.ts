import { describe, expect, it } from 'vitest';
import { drawFortune } from '../algorithms/fortuneEngine';
import { addEntry, clearHistory, loadHistory, removeEntry } from '../services/history';
import { SEED } from '../services/repository';
import { KEYS, type KeyValueStore } from '../services/storage';
import { loadSettings } from '../services/settings';
import { match } from '../utils/router';
import { memory } from './memory';

const out = drawFortune({ topicId: 'hoc-tap', question: '', fortunes: SEED, history: [], random: () => 0 });
if (!out.ok) throw new Error('không gieo được');
const result = out.result;

describe('lịch sử', () => {
  it('lưu, đọc, chỉ lưu câu hỏi khi được truyền', () => {
    const s = memory();
    expect(addEntry(s, result, undefined, '1').ok).toBe(true);
    expect(loadHistory(s).entries[0]!.question).toBe(undefined);
    addEntry(s, { ...result, drawnAt: 'khac' }, 'Hỏi', '2');
    expect(loadHistory(s).entries[0]!.question).toBe('Hỏi');
  });
  it('không lưu trùng một lần gieo', () => {
    const s = memory();
    addEntry(s, result, undefined, '1'); addEntry(s, result, undefined, '2');
    expect(loadHistory(s).entries.length).toBe(1);
  });
  it('xóa một và xóa tất cả', () => {
    const s = memory();
    addEntry(s, result, undefined, '1'); addEntry(s, { ...result, drawnAt: 'b' }, undefined, '2');
    removeEntry(s, '1');
    expect(loadHistory(s).entries.map((e) => e.id)).toEqual(['2']);
    clearHistory(s);
    expect(loadHistory(s)).toEqual({ entries: [], warning: null });
  });
  it('JSON hỏng: không sập, có sao lưu', () => {
    const s = memory({ [KEYS.history]: '{bad' });
    expect(loadHistory(s).entries).toEqual([]);
    expect(s.getItem(`${KEYS.history}:backup`)).toBe('{bad');
  });
  it('bản ghi sai cấu trúc bị bỏ qua', () => {
    const s = memory();
    addEntry(s, result, undefined, '1');
    const list = JSON.parse(s.getItem(KEYS.history)!) as unknown[];
    s.setItem(KEYS.history, JSON.stringify([...list, null, { id: 3 }]));
    const state = loadHistory(s);
    expect(state.entries.length).toBe(1);
    expect(state.warning).toContain('2');
  });
  it('không có storage hoặc đầy bộ nhớ', () => {
    expect(loadHistory(null).warning).toContain('không cho lưu');
    expect(addEntry(null, result, undefined, '1').ok).toBe(false);
    const full: KeyValueStore = { getItem: () => null, removeItem: () => {}, setItem: () => { throw new Error('QuotaExceeded'); } };
    expect(addEntry(full, result, undefined, '1').ok).toBe(false);
  });
});

describe('cài đặt và điều hướng', () => {
  it('cài đặt hỏng dùng mặc định', () => expect(loadSettings(memory({ [KEYS.settings]: '??' }))).toEqual({ theme: 'light', sound: false, motion: true }));
  it('so khớp đường dẫn', () => {
    expect(match('/lich-su/:id', '/lich-su/ab%20c')).toEqual({ id: 'ab c' });
    expect(match('/lich-su/:id', '/lich-su')).toBe(null);
    expect(match('/lich-su/:id', '/lich-su/%E0%A4%A')).toBe(null);
  });
});
