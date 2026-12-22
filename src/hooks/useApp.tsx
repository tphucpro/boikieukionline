import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Fortune, FortuneResult, TopicId } from '../types';
import { drawFortune, ERROR_TEXT, MAX_QUESTION } from '../algorithms/fortuneEngine';
import { isTopicId } from '../data/topics';
import { emptyOverlay, loadOverlay, mergeFortunes, saveOverlay, type Overlay } from '../services/repository';
import { loadSettings, saveSettings, type Settings } from '../services/settings';
import { getStore, KEYS, readJson, writeJson } from '../services/storage';
import { isObject, isResult } from '../services/validation';

interface Session { topicId: TopicId | null; question: string; result: FortuneResult | null; asked: string; drawn: string[] }
export interface Toast { text: string; error: boolean; n: number }

export const local = getStore('local');
const session = getStore('session');

function loadSession(): Session {
  const { value } = readJson(session, KEYS.session);
  const v = isObject(value) ? value : {};
  return {
    topicId: isTopicId(v.topicId) ? v.topicId : null,
    question: typeof v.question === 'string' ? v.question.slice(0, MAX_QUESTION) : '',
    result: isResult(v.result) ? v.result : null,
    asked: typeof v.asked === 'string' ? v.asked.slice(0, MAX_QUESTION) : '',
    drawn: Array.isArray(v.drawn) ? v.drawn.filter((d): d is string => typeof d === 'string') : [],
  };
}

interface App extends Session {
  fortunes: Fortune[];
  overlay: Overlay;
  settings: Settings;
  toast: Toast | null;
  chooseTopic(id: TopicId): void;
  setQuestion(q: string): void;
  draw(): boolean;
  changeData(next: Overlay, message: string): boolean;
  changeSettings(patch: Partial<Settings>): void;
  notify(text: string, error?: boolean): void;
  resetAll(): boolean;
}

const Ctx = createContext<App | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(() => loadOverlay(local));
  const [overlay, setOverlay] = useState(initial.overlay);
  const [sess, setSess] = useState(loadSession);
  const [settings, setSettings] = useState(() => loadSettings(local, window.matchMedia?.('(prefers-color-scheme: dark)').matches));
  const [toast, setToast] = useState<Toast | null>(null);
  const fortunes = useMemo(() => mergeFortunes(overlay), [overlay]);

  const notify = useCallback((text: string, error = false) => setToast({ text, error, n: Date.now() }), []);
  useEffect(() => { if (initial.warning) notify(initial.warning, true); }, [initial, notify]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 4500); return () => clearTimeout(t); }, [toast]);
  useEffect(() => { writeJson(session, KEYS.session, sess); }, [sess]);
  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.dataset.motion = settings.motion ? 'on' : 'off';
  }, [settings]);

  const value: App = {
    ...sess, fortunes, overlay, settings, toast, notify,
    chooseTopic: useCallback((topicId) => setSess((s) => ({ ...s, topicId })), []),
    setQuestion: useCallback((question) => setSess((s) => ({ ...s, question })), []),
    draw: () => {
      const out = drawFortune({ topicId: sess.topicId ?? '', question: sess.question, fortunes, history: sess.drawn });
      if (!out.ok) { notify(ERROR_TEXT[out.error], true); return false; }
      setSess((s) => ({ ...s, result: out.result, asked: s.question.trim(), drawn: [...s.drawn, out.result.fortuneId].slice(-20) }));
      return true;
    },
    changeData: (next, message) => {
      const ok = saveOverlay(local, next);
      setOverlay(next);
      notify(ok ? message : 'Đã áp dụng cho phiên này nhưng không lưu được vào thiết bị.', !ok);
      return ok;
    },
    changeSettings: (patch) => {
      const next = { ...settings, ...patch };
      setSettings(next);
      if (!saveSettings(local, next)) notify('Không lưu được cài đặt trên thiết bị này.', true);
    },
    resetAll: () => {
      try {
        for (const k of Object.values(KEYS)) { local?.removeItem(k); local?.removeItem(`${k}:backup`); session?.removeItem(k); }
      } catch { return false; }
      setOverlay(emptyOverlay());
      setSess({ topicId: null, question: '', result: null, asked: '', drawn: [] });
      setSettings(loadSettings(null));
      return !!local;
    },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): App {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp phải nằm trong AppProvider');
  return v;
}
