import { useState, type ChangeEvent, type FormEvent } from 'react';
import { TOPICS } from '../data/topics';
import { Confirm, Empty, PageTitle, Pager, STATUS_LABEL, TopicFilter } from '../components/ui';
import { useApp } from '../hooks/useApp';
import { emptyOverlay, parseImport, remove, SEED, upsert } from '../services/repository';
import { fortuneErrors } from '../services/validation';
import type { Fortune, TopicId } from '../types';
import { Link } from '../utils/router';
import { fold, paginate } from '../utils/text';

const seedIds = new Set(SEED.map((f) => f.id));
const blank = (): Fortune => ({ id: `rieng-${Date.now().toString(36)}`, code: '', title: '', categories: [], poem: [], startLine: null, endLine: null, literaryContext: '', literaryMeaning: '', reflection: {}, suggestion: '', source: '', verificationStatus: 'chua-xac-minh' });
const MAX_FILE = 1_000_000;

type Pending = { kind: 'delete'; id: string } | { kind: 'import'; items: Fortune[]; skipped: number } | { kind: 'restore' };

function Editor({ start, onDone }: { start: Fortune; onDone(): void }) {
  const { overlay, fortunes, changeData } = useApp();
  const [f, setF] = useState(start);
  const [poem, setPoem] = useState(start.poem.join('\n'));
  const [errors, setErrors] = useState<string[]>([]);
  const locked = seedIds.has(f.id);
  const set = <K extends keyof Fortune>(k: K, v: Fortune[K]) => setF((s) => ({ ...s, [k]: v }));
  const num = (v: string) => (v === '' ? null : Number(v));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const reflection = Object.fromEntries(f.categories.map((c) => [c, f.reflection[c] ?? '']).filter(([, v]) => v!.trim()));
    const next: Fortune = { ...f, poem: poem.split('\n').map((l) => l.trim()).filter(Boolean), reflection };
    const found = fortuneErrors(next);
    if (fortunes.some((o) => o.id !== next.id && o.code === next.code)) found.push('Mã quẻ đã được dùng.');
    if (found.length) return setErrors(found);
    changeData(upsert(overlay, [next]), 'Đã lưu quẻ.');
    onDone();
  };

  const area = (label: string, k: 'literaryContext' | 'literaryMeaning' | 'suggestion') => (
    <label className="block font-semibold">{label}<textarea className="field mt-1" rows={2} value={f[k]} onChange={(e) => set(k, e.target.value)} /></label>
  );
  return (
    <form onSubmit={submit} className="card space-y-3" noValidate>
      <h2 className="h2">{start.code ? `Sửa quẻ ${start.code}` : 'Thêm quẻ mới'}</h2>
      {locked && <p className="text-sm text-muted">Quẻ gốc: chỉ sửa được phần diễn giải; câu thơ, số câu và nguồn bị khóa.</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block font-semibold">Mã quẻ<input className="field mt-1" value={f.code} onChange={(e) => set('code', e.target.value)} /></label>
        <label className="block font-semibold">Tiêu đề<input className="field mt-1" value={f.title} onChange={(e) => set('title', e.target.value)} /></label>
      </div>
      <label className="block font-semibold">Câu thơ (mỗi câu một dòng)<textarea className="field mt-1" rows={4} value={poem} readOnly={locked} onChange={(e) => { setPoem(e.target.value); set('verificationStatus', 'chua-xac-minh'); }} /></label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block font-semibold">Câu bắt đầu (để trống nếu chưa rõ)<input type="number" min={1} max={3254} className="field mt-1" readOnly={locked} value={f.startLine ?? ''} onChange={(e) => set('startLine', num(e.target.value))} /></label>
        <label className="block font-semibold">Câu kết thúc<input type="number" min={1} max={3254} className="field mt-1" readOnly={locked} value={f.endLine ?? ''} onChange={(e) => set('endLine', num(e.target.value))} /></label>
      </div>
      <fieldset>
        <legend className="font-semibold">Chủ đề và lời chiêm nghiệm</legend>
        {TOPICS.map((t) => (
          <div key={t.id} className="mt-1">
            <label className="flex items-center gap-2"><input type="checkbox" checked={f.categories.includes(t.id)} onChange={(e) => set('categories', e.target.checked ? [...f.categories, t.id] : f.categories.filter((c) => c !== t.id))} />{t.name}</label>
            {f.categories.includes(t.id) && <textarea aria-label={`Chiêm nghiệm cho ${t.name}`} className="field" rows={2} value={f.reflection[t.id] ?? ''} onChange={(e) => set('reflection', { ...f.reflection, [t.id]: e.target.value })} />}
          </div>
        ))}
      </fieldset>
      {area('Bối cảnh trong truyện', 'literaryContext')}
      {area('Giải nghĩa', 'literaryMeaning')}
      {area('Gợi ý hành động', 'suggestion')}
      <label className="block font-semibold">Nguồn văn bản<input className="field mt-1" readOnly={locked} value={f.source} onChange={(e) => set('source', e.target.value)} placeholder="Tên sách, nhà xuất bản, năm, trang" /></label>
      {!locked && (
        <label className="flex items-start gap-2"><input type="checkbox" className="mt-1" checked={f.verificationStatus === 'nguoi-dung-xac-minh'} onChange={(e) => set('verificationStatus', e.target.checked ? 'nguoi-dung-xac-minh' : 'chua-xac-minh')} /><span>Tôi đã đối chiếu từng chữ và số câu với nguồn ghi trên. Chỉ quẻ đã xác nhận mới được gieo.</span></label>
      )}
      {errors.length > 0 && <ul role="alert" className="error list-disc pl-5">{errors.map((x) => <li key={x}>{x}</li>)}</ul>}
      <div className="flex gap-2"><button className="btn">Lưu quẻ</button><button type="button" className="btn-ghost" onClick={onDone}>Hủy</button></div>
    </form>
  );
}

export function ManagePage() {
  const { fortunes, overlay, changeData, notify } = useApp();
  const [editing, setEditing] = useState<Fortune | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState<TopicId | ''>('');
  const [page, setPage] = useState(1);
  const q = fold(query);
  const view = paginate(fortunes.filter((f) => (!topic || f.categories.includes(topic)) && (!q || fold(`${f.code} ${f.title} ${f.poem.join(' ')}`).includes(q))), page, 10);

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setErrors([]);
    try {
      if (file.size > MAX_FILE) return setErrors(['Tệp lớn hơn 1 MB.']);
      const out = parseImport(await file.text());
      setErrors(out.errors);
      if (out.valid.length) setPending({ kind: 'import', items: out.valid, skipped: out.errors.length });
    } catch {
      setErrors(['Không đọc được tệp.']);
    } finally {
      input.value = '';
    }
  };

  const exportJson = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(fortunes, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'kieu-ky-que.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('Đã tạo tệp xuất dữ liệu.');
  };

  const run = () => {
    if (pending?.kind === 'delete') changeData(remove(overlay, pending.id), 'Đã xóa quẻ.');
    if (pending?.kind === 'import') changeData(upsert(overlay, pending.items), `Đã nhập ${pending.items.length} quẻ.`);
    if (pending?.kind === 'restore') changeData(emptyOverlay(), 'Đã khôi phục bộ quẻ gốc.');
    setPending(null);
  };
  const dialog = pending?.kind === 'import'
    ? { title: 'Nhập dữ liệu?', body: `${pending.items.length} quẻ hợp lệ sẽ được thêm hoặc ghi đè theo ID. ${pending.skipped} mục lỗi bị bỏ qua.`, label: 'Nhập' }
    : pending?.kind === 'restore'
      ? { title: 'Khôi phục bộ quẻ gốc?', body: 'Mọi quẻ bạn tự thêm và mọi chỉnh sửa sẽ mất.', label: 'Khôi phục' }
      : { title: 'Xóa quẻ?', body: 'Quẻ tự thêm sẽ mất hẳn; quẻ gốc có thể khôi phục sau.', label: 'Xóa' };

  return (
    <>
      <PageTitle title="Quản lý dữ liệu quẻ" intro="Thêm, sửa, xóa, nhập và xuất quẻ. Thay đổi chỉ lưu trên thiết bị này." />
      <p className="mb-4"><Link to="/thu-vien" className="link">← Thư viện</Link></p>
      {editing ? <Editor key={editing.id} start={editing} onDone={() => setEditing(null)} /> : (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <button className="btn" onClick={() => setEditing(blank())}>Thêm quẻ</button>
            <button className="btn-ghost" onClick={exportJson}>Xuất JSON</button>
            <label className="btn-ghost cursor-pointer">Nhập JSON<input type="file" accept=".json,application/json" className="sr-only" onChange={onFile} /></label>
            <button className="btn-ghost" onClick={() => setPending({ kind: 'restore' })}>Khôi phục bộ gốc</button>
          </div>
          {errors.length > 0 && <ul role="alert" className="error card mb-4 list-disc pl-8">{errors.slice(0, 10).map((x) => <li key={x}>{x}</li>)}</ul>}
          <div className="mb-3 grid gap-3 sm:grid-cols-2">
            <label className="block text-sm font-semibold">Tìm quẻ<input type="search" className="field mt-1" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} /></label>
            <TopicFilter value={topic} onChange={(v) => { setTopic(v); setPage(1); }} />
          </div>
          {view.items.length === 0 ? <Empty>Không có quẻ nào.</Empty> : (
            <ul className="space-y-2">
              {view.items.map((f) => (
                <li key={f.id} className="card flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0"><p className="font-bold">{f.code} · {f.title}</p><p className="text-sm text-muted">{STATUS_LABEL[f.verificationStatus]}</p></div>
                  <div className="flex gap-2">
                    <button className="btn-ghost" aria-label={`Sửa ${f.code}`} onClick={() => setEditing(f)}>Sửa</button>
                    <button className="btn-ghost" aria-label={`Xóa ${f.code}`} onClick={() => setPending({ kind: 'delete', id: f.id })}>Xóa</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Pager current={view.current} pages={view.pages} onPage={setPage} />
        </>
      )}
      <Confirm open={!!pending} title={dialog.title} body={dialog.body} confirmLabel={dialog.label} onConfirm={run} onCancel={() => setPending(null)} />
    </>
  );
}
