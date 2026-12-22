import { useEffect, useRef, useState, type FormEvent } from 'react';
import { eligibleFortunes, MAX_QUESTION } from '../algorithms/fortuneEngine';
import { TOPICS, topicById } from '../data/topics';
import { OpenBook } from '../components/art';
import { Empty, PageTitle } from '../components/ui';
import { useApp } from '../hooks/useApp';
import { Link, navigate } from '../utils/router';
import { chime } from '../utils/sound';

/** Trang gieo quẻ: tổng kết lựa chọn và thực hiện gieo. */
export function DrawPage() {
  const { topicId, question, fortunes, settings, draw } = useApp();
  const [opening, setOpening] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const topic = topicById(topicId);
  const count = topic ? eligibleFortunes(fortunes, topic.id).length : 0;

  const start = () => {
    if (opening) return;
    const still = !settings.motion || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    setOpening(true);
    if (settings.sound) chime();
    timer.current = setTimeout(() => { if (draw()) navigate('/ket-qua'); else setOpening(false); }, still ? 0 : 1300);
  };

  return (
    <>
      <PageTitle title="Gieo quẻ" intro="Giữ điều muốn hỏi trong lòng, rồi mở sách." />
      {!topic ? (
        <Empty><p className="mb-3">Bạn chưa chọn chủ đề.</p><Link to="/chu-de" className="btn">Chọn chủ đề</Link></Empty>
      ) : (
        <div className="card mx-auto max-w-xl text-center">
          <p>Chủ đề: <strong>{topic.icon} {topic.name}</strong> ({count} quẻ)</p>
          <p className="mt-1 break-words text-muted">{question.trim() ? `“${question.trim()}”` : 'Gieo không kèm câu hỏi.'}</p>
          <OpenBook className={`mx-auto my-4 w-full max-w-sm ${opening ? 'opening' : ''}`} />
          <p role="status" className="min-h-6">{opening ? 'Đang mở sách…' : ''}</p>
          {count === 0 && <p role="alert" className="error">Chủ đề này chưa có quẻ đã xác minh.</p>}
          <div className="mt-3 flex flex-wrap justify-center gap-3">
            <button className="btn" disabled={opening || count === 0} onClick={start}>Mở sách gieo quẻ</button>
            <Link to="/chu-de" className="btn-ghost">Đổi chủ đề</Link>
            <Link to="/cau-hoi" className="btn-ghost">Sửa câu hỏi</Link>
          </div>
        </div>
      )}
    </>
  );
}

export function TopicPage() {
  const { topicId, chooseTopic, fortunes } = useApp();
  return (
    <>
      <PageTitle title="Chọn chủ đề" intro="Điều gì đang ở trong tâm trí bạn?" />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TOPICS.map((t) => {
          const n = eligibleFortunes(fortunes, t.id).length;
          return (
            <li key={t.id}>
              <button aria-pressed={topicId === t.id} className="card topic h-full w-full text-left" style={{ borderTopColor: t.color }} onClick={() => { chooseTopic(t.id); navigate('/cau-hoi'); }}>
                <span aria-hidden className="text-3xl">{t.icon}</span>
                <span className="mt-2 block font-display text-xl font-bold">{t.name}</span>
                <span className="block text-muted">{t.description}</span>
                <span className="mt-2 block text-sm">{n ? `${n} quẻ` : 'Chưa có quẻ đã xác minh'}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function QuestionPage() {
  const { topicId, question, setQuestion } = useApp();
  const [error, setError] = useState('');
  const topic = topicById(topicId);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = question.trim();
    if (!q) return setError('Bạn chưa nhập câu hỏi. Hãy viết một câu, hoặc chọn “Gieo không kèm câu hỏi”.');
    if (q.length > MAX_QUESTION) return setError(`Câu hỏi dài quá ${MAX_QUESTION} ký tự.`);
    navigate('/gieo-que');
  };
  if (!topic) return (<><PageTitle title="Đặt câu hỏi" /><Empty><p className="mb-3">Hãy chọn chủ đề trước.</p><Link to="/chu-de" className="btn">Chọn chủ đề</Link></Empty></>);
  return (
    <>
      <PageTitle title="Đặt câu hỏi" intro={`Chủ đề: ${topic.name}. Câu hỏi chỉ nằm trên thiết bị này.`} />
      <form onSubmit={submit} className="card max-w-2xl" noValidate>
        <label htmlFor="q" className="font-semibold">Điều bạn muốn chiêm nghiệm</label>
        <textarea id="q" className="field mt-2" rows={4} value={question} aria-invalid={!!error} aria-describedby="q-help"
          placeholder="Ví dụ: Mình nên làm gì để học đều hơn?" onChange={(e) => { setQuestion(e.target.value); setError(''); }} />
        <p id="q-help" className={`text-sm ${question.length > MAX_QUESTION ? 'error' : 'text-muted'}`}>{question.length}/{MAX_QUESTION} ký tự</p>
        {error && <p role="alert" className="error mt-2">{error}</p>}
        <div className="mt-4 flex flex-wrap gap-3">
          <button className="btn" type="submit">Tiếp tục</button>
          <button className="btn-ghost" type="button" onClick={() => { setQuestion(''); navigate('/gieo-que'); }}>Gieo không kèm câu hỏi</button>
          <Link to="/chu-de" className="btn-ghost">Đổi chủ đề</Link>
        </div>
      </form>
    </>
  );
}
