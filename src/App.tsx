import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Lotus } from './components/art';
import { ErrorBoundary } from './components/ui';
import { AppProvider, useApp } from './hooks/useApp';
import { DrawPage, QuestionPage, TopicPage } from './pages/Flow';
import { HistoryPage } from './pages/History';
import { Home } from './pages/Home';
import { AboutPage, ExplorePage, GuidePage, NotFound, SettingsPage } from './pages/Info';
import { LibraryPage } from './pages/Library';
import { ManagePage } from './pages/Manage';
import { HistoryDetail, ResultPage } from './pages/Result';
import { Link, match, usePath } from './utils/router';

const NAV = [['/', 'Trang chủ'], ['/gieo-que', 'Gieo quẻ'], ['/thu-vien', 'Thư viện'], ['/kham-pha', 'Khám phá'], ['/lich-su', 'Lịch sử'], ['/huong-dan', 'Hướng dẫn'], ['/gioi-thieu', 'Giới thiệu'], ['/cai-dat', 'Cài đặt']] as const;

const ROUTES: Record<string, () => ReactNode> = {
  '/': () => <Home />, '/gieo-que': () => <DrawPage />, '/chu-de': () => <TopicPage />, '/cau-hoi': () => <QuestionPage />,
  '/ket-qua': () => <ResultPage />, '/lich-su': () => <HistoryPage />, '/thu-vien': () => <LibraryPage />,
  '/thu-vien/quan-ly': () => <ManagePage />, '/kham-pha': () => <ExplorePage />, '/gioi-thieu': () => <AboutPage />,
  '/cai-dat': () => <SettingsPage />, '/huong-dan': () => <GuidePage />,
};

function Shell() {
  const path = usePath();
  const { toast, settings, changeSettings } = useApp();
  const [menu, setMenu] = useState(false);
  const main = useRef<HTMLElement>(null);
  const first = useRef(true);
  useEffect(() => {
    setMenu(false);
    if (first.current) { first.current = false; return; }
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [path]);

  const detail = match('/lich-su/:id', path);
  const page = detail ? <HistoryDetail key={detail.id} id={detail.id!} /> : (ROUTES[path.replace(/\/+$/, '') || '/'] ?? (() => <NotFound />))();

  return (
    <div className="min-h-screen">
      <button className="skip" onClick={() => main.current?.focus()}>Bỏ qua đến nội dung</button>
      <header className="border-b border-line bg-card">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-4 py-3">
          <Link to="/" className="mr-auto flex items-center gap-2 font-display text-2xl font-bold text-accent"><Lotus className="h-7 w-11 text-gold" />Kiều Ký</Link>
          <button className="btn-ghost" onClick={() => changeSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })} aria-label={settings.theme === 'dark' ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}>{settings.theme === 'dark' ? '☀' : '☾'}</button>
          <button className="btn-ghost lg:hidden" aria-expanded={menu} aria-controls="nav" onClick={() => setMenu(!menu)}>☰ Mục lục</button>
          <nav id="nav" aria-label="Điều hướng chính" className={`${menu ? 'flex' : 'hidden'} w-full flex-col gap-1 lg:flex lg:flex-row lg:justify-end`}>
            {NAV.map(([to, label]) => <Link key={to} to={to} current={path === to} className="navlink">{label}</Link>)}
          </nav>
        </div>
      </header>
      <main id="main" ref={main} tabIndex={-1} className="mx-auto max-w-5xl px-4 py-8 outline-none">
        <ErrorBoundary key={path}><div className="page">{page}</div></ErrorBoundary>
      </main>
      <footer className="border-t border-line px-4 py-6 text-center text-sm text-muted">Kiều Ký · Chiêm nghiệm cùng Truyện Kiều của Nguyễn Du · Không phải lời tiên đoán.</footer>
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 flex justify-center px-4">
        {toast && <p key={toast.n} className={`toast ${toast.error ? 'toast-error' : ''}`}>{toast.error ? '⚠ ' : '✓ '}{toast.text}</p>}
      </div>
    </div>
  );
}

export default function App() {
  return <ErrorBoundary><AppProvider><Shell /></AppProvider></ErrorBoundary>;
}
