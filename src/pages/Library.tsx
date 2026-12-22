import { useState } from 'react';
import { Empty, PageTitle, Pager, Poem, SourceNote, TopicFilter, TopicTag } from '../components/ui';
import { useApp } from '../hooks/useApp';
import type { TopicId } from '../types';
import { Link } from '../utils/router';
import { fold, lineRef, paginate } from '../utils/text';

export function LibraryPage() {
  const { fortunes } = useApp();
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState<TopicId | ''>('');
  const [page, setPage] = useState(1);
  const q = fold(query);
  const found = fortunes.filter((f) => f.verificationStatus !== 'chua-xac-minh' && (!topic || f.categories.includes(topic))
    && (!q || fold(`${f.code} ${f.title} ${f.poem.join(' ')}`).includes(q) || String(f.startLine) === q));
  const view = paginate(found, page, 6);
  return (
    <>
      <PageTitle title="Thư viện quẻ Kiều" intro="Các quẻ đã xác minh. Tìm được cả khi gõ không dấu, hoặc gõ số câu bắt đầu." />
      <p className="mb-4"><Link to="/thu-vien/quan-ly" className="btn-ghost">Quản lý dữ liệu quẻ</Link></p>
      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <label className="block text-sm font-semibold">Tìm câu thơ<input type="search" className="field mt-1" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder="vd: tram nam, 3251" /></label>
        <TopicFilter value={topic} onChange={(v) => { setTopic(v); setPage(1); }} />
      </div>
      <p role="status" className="mb-3 text-sm text-muted">{found.length} quẻ</p>
      {view.items.length === 0 ? <Empty>Không tìm thấy quẻ nào khớp. Hãy thử từ khóa khác hoặc bỏ bộ lọc.</Empty> : (
        <ul className="grid gap-4 md:grid-cols-2">
          {view.items.map((f) => (
            <li key={f.id} className="card">
              <p className="text-sm text-muted">{f.code} · {lineRef(f.startLine, f.endLine)}</p>
              <h2 className="font-display text-xl font-bold">{f.title}</h2>
              <Poem lines={f.poem} />
              <p className="my-2 flex flex-wrap gap-1">{f.categories.map((c) => <TopicTag key={c} id={c} />)}</p>
              <details>
                <summary className="cursor-pointer font-semibold">Ý nghĩa văn học và nguồn</summary>
                <p className="my-2">{f.literaryContext}</p><p className="mb-2">{f.literaryMeaning}</p>
                <SourceNote source={f.source} status={f.verificationStatus} start={f.startLine} end={f.endLine} />
              </details>
            </li>
          ))}
        </ul>
      )}
      <Pager current={view.current} pages={view.pages} onPage={setPage} />
    </>
  );
}
