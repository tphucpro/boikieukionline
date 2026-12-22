/** Router theo hash: chạy được cả khi mở tệp trực tiếp (file://). */
import { useSyncExternalStore, type ReactNode } from 'react';

const read = () => window.location.hash.replace(/^#/, '') || '/';
const subscribe = (cb: () => void) => { window.addEventListener('hashchange', cb); return () => window.removeEventListener('hashchange', cb); };

export const usePath = (): string => useSyncExternalStore(subscribe, read, () => '/');
export const navigate = (to: string) => { window.location.hash = to; };

/** So khớp "/a/:id" với đường dẫn; trả về tham số hoặc null. */
export function match(pattern: string, path: string): Record<string, string> | null {
  const p = pattern.split('/').filter(Boolean);
  const s = (path.split('?')[0] ?? '').split('/').filter(Boolean);
  if (p.length !== s.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < p.length; i++) {
    const a = p[i]!; const b = s[i]!;
    if (a.startsWith(':')) {
      try { params[a.slice(1)] = decodeURIComponent(b); } catch { return null; }
    } else if (a !== b) return null;
  }
  return params;
}

export function Link({ to, className, children, current }: { to: string; className?: string; children: ReactNode; current?: boolean }) {
  return <a href={`#${to}`} className={className} aria-current={current ? 'page' : undefined}>{children}</a>;
}
