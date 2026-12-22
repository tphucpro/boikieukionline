import { Component, useEffect, useRef, type ReactNode } from 'react';
import { TOPICS, topicById } from '../data/topics';
import type { Fortune, TopicId } from '../types';
import { lineRef } from '../utils/text';

export function PageTitle({ title, intro }: { title: string; intro?: string }) {
  useEffect(() => { document.title = `${title} · Kiều Ký`; }, [title]);
  return (
    <header className="mb-6">
      <h1 className="font-display text-3xl font-bold text-accent sm:text-4xl">{title}</h1>
      <div aria-hidden className="ornament" />
      {intro && <p className="mt-2 max-w-2xl text-muted">{intro}</p>}
    </header>
  );
}

export function Poem({ lines, large }: { lines: readonly string[]; large?: boolean }) {
  return (
    <blockquote lang="vi" className={`poem ${large ? 'text-xl sm:text-2xl' : 'text-lg'}`}>
      {lines.map((l, i) => <p key={i} className={i % 2 === 0 ? 'pl-6' : ''}>{l}</p>)}
    </blockquote>
  );
}

export const STATUS_LABEL: Record<Fortune['verificationStatus'], string> = {
  'chua-xac-minh': 'Chưa xác minh (không được gieo)',
  'doi-chieu-so': 'Đã đối chiếu bản chép số',
  'nguoi-dung-xac-minh': 'Người dùng tự xác minh',
};

export function SourceNote({ source, status, start, end }: { source: string; status: Fortune['verificationStatus']; start: number | null; end: number | null }) {
  return (
    <div className="rounded-lg border border-line p-3 text-sm text-muted">
      <p className="font-semibold">{lineRef(start, end)} · {STATUS_LABEL[status]}</p>
      <p className="break-words">Nguồn: {source || 'Chưa ghi nguồn.'}</p>
    </div>
  );
}

export function TopicFilter({ value, onChange }: { value: TopicId | ''; onChange(v: TopicId | ''): void }) {
  return (
    <label className="block text-sm font-semibold">Chủ đề
      <select className="field mt-1" value={value} onChange={(e) => onChange(e.target.value as TopicId | '')}>
        <option value="">Tất cả chủ đề</option>
        {TOPICS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
      </select>
    </label>
  );
}

export const TopicTag = ({ id }: { id: TopicId }) => (
  <span className="tag"><span aria-hidden>{topicById(id)?.icon} </span>{topicById(id)?.name ?? id}</span>
);

export function Pager({ current, pages, onPage }: { current: number; pages: number; onPage(p: number): void }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Phân trang" className="mt-6 flex items-center justify-center gap-3">
      <button className="btn-ghost" disabled={current <= 1} onClick={() => onPage(current - 1)}>← Trước</button>
      <span>Trang {current}/{pages}</span>
      <button className="btn-ghost" disabled={current >= pages} onClick={() => onPage(current + 1)}>Sau →</button>
    </nav>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div role="status" className="card text-center text-muted">{children}</div>;
}

export function Confirm({ open, title, body, confirmLabel = 'Xóa', onConfirm, onCancel }: { open: boolean; title: string; body: string; confirmLabel?: string; onConfirm(): void; onCancel(): void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className="card m-auto max-w-sm" aria-labelledby="confirm-title" onCancel={(e) => { e.preventDefault(); onCancel(); }}>
      {open && (<>
        <h2 id="confirm-title" className="font-display text-xl font-bold">{title}</h2>
        <p className="my-3">{body}</p>
        <div className="flex justify-end gap-2">
          <button className="btn-ghost" autoFocus onClick={onCancel}>Hủy</button>
          <button className="btn" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </>)}
    </dialog>
  );
}

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="card mx-auto my-12 max-w-md text-center">
        <h2 className="font-display text-2xl">Trang này gặp lỗi hiển thị</h2>
        <p className="my-3">Lịch sử của bạn không bị xóa. Hãy tải lại trang.</p>
        <button className="btn" onClick={() => { window.location.hash = '/'; window.location.reload(); }}>Về trang chủ</button>
      </div>
    );
  }
}
