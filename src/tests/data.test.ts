import { describe, expect, it } from 'vitest';
import { mergeFortunes, parseImport, protect, remove, SEED, upsert, emptyOverlay, loadOverlay } from '../services/repository';
import { fortuneErrors, validateDataset } from '../services/validation';
import { fold, paginate } from '../utils/text';
import { KEYS } from '../services/storage';
import { memory } from './memory';

describe('dữ liệu quẻ', () => {
  it('toàn bộ dữ liệu gốc hợp lệ, ID và mã không trùng', () => {
    const out = validateDataset(SEED);
    expect(out.errors).toEqual([]);
    expect(new Set(SEED.map((f) => f.code)).size).toBe(SEED.length);
  });
  it('số câu khớp số dòng thơ và nằm trong 1–3254', () => {
    for (const f of SEED) { expect(f.endLine! - f.startLine! + 1).toBe(f.poem.length); expect(f.startLine! >= 1 && f.endLine! <= 3254).toBe(true); }
  });
  it('báo thiếu trường bắt buộc', () => expect(fortuneErrors({ id: 'x' }).length > 3).toBe(true));
  it('báo ID trùng', () => expect(validateDataset([SEED[0], SEED[0]]).errors.join()).toContain('trùng lặp'));
  it('báo JSON hỏng và dữ liệu rỗng', () => {
    expect(parseImport('{oops').errors[0]).toContain('JSON bị hỏng');
    expect(parseImport('[]').errors.length).toBe(1);
    expect(parseImport('{}').errors.length).toBe(1);
  });
  it('không cho sửa câu thơ, nguồn của quẻ gốc', () => {
    const p = protect({ ...SEED[0]!, poem: ['câu giả'], source: 'giả', title: 'Tiêu đề mới' });
    expect(p.poem).toEqual(SEED[0]!.poem);
    expect(p.source).toBe(SEED[0]!.source);
    expect(p.title).toBe('Tiêu đề mới');
  });
  it('quẻ nhập ngoài không được mang nhãn đã đối chiếu', () =>
    expect(protect({ ...SEED[0]!, id: 'moi' }).verificationStatus).toBe('chua-xac-minh'));
  it('thêm, xóa và khôi phục', () => {
    let o = upsert(emptyOverlay(), [{ ...SEED[0]!, id: 'moi' }]);
    expect(mergeFortunes(o).length).toBe(SEED.length + 1);
    o = remove(o, 'moi'); o = remove(o, SEED[0]!.id);
    expect(mergeFortunes(o).length).toBe(SEED.length - 1);
    expect(mergeFortunes(emptyOverlay()).length).toBe(SEED.length);
  });
  it('lớp dữ liệu hỏng thì dùng bộ gốc và sao lưu', () => {
    const s = memory({ [KEYS.data]: 'xxx' });
    expect(loadOverlay(s).overlay).toEqual(emptyOverlay());
    expect(s.getItem(`${KEYS.data}:backup`)).toBe('xxx');
  });
  it('tìm không dấu và phân trang', () => {
    expect(fold('Trăm năm ĐỜI')).toBe('tram nam doi');
    expect(paginate([1, 2, 3], 9, 2)).toEqual({ pages: 2, current: 2, items: [3] });
    expect(paginate([], 1, 5).items).toEqual([]);
  });
});
