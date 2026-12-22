import { useState } from 'react';
import { Confirm, Empty, PageTitle, Pager, TopicFilter, TopicTag } from '../components/ui';
import { local, useApp } from '../hooks/useApp';
import { clearHistory, loadHistory, removeEntry } from '../services/history';
import type { TopicId } from '../types';
import { Link } from '../utils/router';
import { fold, formatTime, paginate } from '../utils/text';

export function HistoryPage() {
  const { notify } = useApp();
  const [state, setState] = useState(() => loadHistory(local));
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState<TopicId | ''>('');
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<string | null>(null);

  const q = fold(query);
  const found = state.entries.filter((e) => (!topic || e.result.topicId === topic)
    && (!q || fold([e.result.code, e.result.title, ...e.result.poem, e.question ?? ''].join(' ')).includes(q)));
  const view = paginate(found, page, 8);

  const confirm = () => {
    const ok = target === '*' ? clearHistory(local) : removeEntry(local, target!);
    notify(ok ? 'Đã xóa.' : 'Không xóa được dữ liệu.', !ok);
    setState(loadHistory(local));
    setTarget(null);
  };

  return (
    <>
      <PageTitle title="Lịch sử gieo quẻ" intro="Chỉ lưu trên thiết bị này, khi bạn bấm “Lưu kết quả”." />
      {state.warning && <p role="alert" className="error card mb-4">{state.warning}</p>}
      {state.entries.length === 0 ? (
        <Empty><p className="mb-3">Chưa có kết quả nào được lưu.</p><Link to="/gieo-que" className="btn">Gieo quẻ</Link></Empty>
      ) : (
        <>
          <div className="mb-4 grid gap-3 sm:grid-cols-2">
            <label className="block text-sm font-semibold">Tìm kiếm<input type="search" className="field mt-1" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder="Câu thơ, mã quẻ, câu hỏi…" /></label>
            <TopicFilter value={topic} onChange={(v) => { setTopic(v); setPage(1); }} />
          </div>
          {view.items.length === 0 ? <Empty>Không có bản ghi nào khớp.</Empty> : (
            <ul className="space-y-3">
              {view.items.map((e) => (
                <li key={e.id} className="card">
                  <p className="text-sm text-muted">{formatTime(e.savedAt)} · {e.result.code} <TopicTag id={e.result.topicId} /></p>
                  <p className="font-display text-lg italic">{e.result.poem[0]}</p>
                  {e.question && <p className="break-words text-sm">Câu hỏi: {e.question}</p>}
                  <div className="mt-2 flex gap-2">
                    <Link to={`/lich-su/${encodeURIComponent(e.id)}`} className="btn-ghost">Xem chi tiết</Link>
                    <button className="btn-ghost" onClick={() => setTarget(e.id)}>Xóa</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Pager current={view.current} pages={view.pages} onPage={setPage} />
          <button className="btn mt-6" onClick={() => setTarget('*')}>Xóa toàn bộ lịch sử</button>
        </>
      )}
      <Confirm open={target !== null} title={target === '*' ? 'Xóa toàn bộ lịch sử?' : 'Xóa bản ghi này?'} body="Không thể khôi phục sau khi xóa." onCancel={() => setTarget(null)} onConfirm={confirm} />
    </>
  );
}
