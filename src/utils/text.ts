/** Bỏ dấu để tìm kiếm: "tram nam" khớp "Trăm năm". */
export const fold = (s: string): string =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();

export const formatTime = (iso: string): string => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? 'Không rõ thời điểm' : d.toLocaleString('vi-VN');
};

export const lineRef = (a: number | null, b: number | null): string =>
  a == null ? 'Chưa xác định vị trí câu' : b == null || b === a ? `Câu ${a}` : `Câu ${a}–${b}`;

export function paginate<T>(items: readonly T[], page: number, size: number) {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(pages, Math.max(1, Math.floor(page) || 1));
  return { pages, current, items: items.slice((current - 1) * size, current * size) };
}
