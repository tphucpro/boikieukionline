import { useState } from 'react';
import { topicById } from '../data/topics';
import { Lotus } from '../components/art';
import { Confirm, Empty, PageTitle, Poem, SourceNote, TopicTag } from '../components/ui';
import { local, useApp } from '../hooks/useApp';
import { addEntry, loadHistory, removeEntry } from '../services/history';
import type { FortuneResult } from '../types';
import { Link, navigate } from '../utils/router';
import { formatTime } from '../utils/text';

export function ResultView({ r, question }: { r: FortuneResult; question?: string }) {
  const layers: [string, string][] = [['Bối cảnh trong Truyện Kiều', r.context], ['Giải nghĩa', r.meaning], ['Thông điệp chiêm nghiệm', r.message], ['Gợi ý hành động', r.suggestion]];
  return (
    <article className="card scroll-in mx-auto max-w-2xl" aria-labelledby="que-title">
      <Lotus className="mx-auto h-10 w-16 text-gold" />
      <p className="text-center text-sm tracking-widest text-muted">QUẺ SỐ {r.code}</p>
      <h2 id="que-title" className="text-center font-display text-2xl font-bold">{r.title || 'Quẻ chưa có tên'}</h2>
      <p className="mt-2 text-center"><TopicTag id={r.topicId} /></p>
      {question && <p className="mt-2 break-words text-center text-muted">“{question}”</p>}
      <div className="my-5 border-y border-gold py-4">{r.poem.length ? <Poem lines={r.poem} large /> : <p>Thiếu nội dung câu thơ.</p>}</div>
      <p className="mb-3 text-sm text-muted">Câu thơ trên là nguyên văn Truyện Kiều (Nguyễn Du) theo nguồn ghi bên dưới. Các phần sau là diễn giải của ứng dụng.</p>
      {layers.map(([h, body]) => (
        <section key={h} className="mb-4"><h3 className="font-display text-lg font-bold text-accent">{h}</h3><p>{body || 'Chưa có nội dung.'}</p></section>
      ))}
      <SourceNote source={r.source} status={r.verificationStatus} start={r.startLine} end={r.endLine} />
      <p className="mt-3 text-center text-sm text-muted">Gieo lúc {formatTime(r.drawnAt)} · Quẻ được chọn ngẫu nhiên, không dự đoán tương lai.</p>
    </article>
  );
}

export function ResultPage() {
  const { result, asked, notify } = useApp();
  const [keepQuestion, setKeepQuestion] = useState(false);
  const [saved, setSaved] = useState(() => loadHistory(local).entries.some((e) => e.result.drawnAt === result?.drawnAt && e.result.fortuneId === result?.fortuneId));
  if (!result) return (<><PageTitle title="Kết quả" /><Empty><p className="mb-3">Chưa có quẻ nào trong phiên này.</p><Link to="/gieo-que" className="btn">Đi gieo quẻ</Link></Empty></>);

  const save = () => {
    const out = addEntry(local, result, keepQuestion ? asked : undefined, globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`);
    notify(out.message, !out.ok);
    if (out.ok) setSaved(true);
  };
  return (
    <>
      <PageTitle title="Quẻ của bạn" />
      <ResultView r={result} question={asked} />
      <div className="mx-auto mt-4 max-w-2xl">
        {asked && !saved && (
          <label className="mb-3 flex items-center gap-2"><input type="checkbox" checked={keepQuestion} onChange={(e) => setKeepQuestion(e.target.checked)} /> Lưu cả câu hỏi của tôi</label>
        )}
        <div className="flex flex-wrap justify-center gap-3">
          <button className="btn" onClick={() => navigate('/gieo-que')}>Gieo quẻ mới</button>
          <button className="btn-ghost" onClick={save} disabled={saved}>{saved ? 'Đã lưu' : 'Lưu kết quả'}</button>
          <Link to="/lich-su" className="btn-ghost">Xem lịch sử</Link>
          <Link to="/" className="btn-ghost">Quay về trang chủ</Link>
        </div>
      </div>
    </>
  );
}

export function HistoryDetail({ id }: { id: string }) {
  const { notify } = useApp();
  const [ask, setAsk] = useState(false);
  const entry = loadHistory(local).entries.find((e) => e.id === id);
  if (!entry) return (<><PageTitle title="Chi tiết lịch sử" /><Empty><p className="mb-3">Không tìm thấy bản ghi này (có thể đã bị xóa).</p><Link to="/lich-su" className="btn">Về lịch sử</Link></Empty></>);
  return (
    <>
      <PageTitle title="Chi tiết lịch sử" intro={`Lưu lúc ${formatTime(entry.savedAt)} · ${topicById(entry.result.topicId)?.name}`} />
      <ResultView r={entry.result} question={entry.question} />
      <div className="mt-4 flex justify-center gap-3">
        <Link to="/lich-su" className="btn-ghost">← Lịch sử</Link>
        <button className="btn" onClick={() => setAsk(true)}>Xóa bản ghi</button>
      </div>
      <Confirm open={ask} title="Xóa bản ghi?" body="Không thể khôi phục sau khi xóa." onCancel={() => setAsk(false)}
        onConfirm={() => { setAsk(false); const ok = removeEntry(local, id); notify(ok ? 'Đã xóa bản ghi.' : 'Không xóa được.', !ok); if (ok) navigate('/lich-su'); }} />
    </>
  );
}
