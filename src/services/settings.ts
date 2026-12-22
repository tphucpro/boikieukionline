import { KEYS, readJson, writeJson, type KeyValueStore } from './storage';
import { isObject } from './validation';

export interface Settings { theme: 'light' | 'dark'; sound: boolean; motion: boolean }

export function loadSettings(store: KeyValueStore | null, prefersDark = false): Settings {
  const { value } = readJson(store, KEYS.settings);
  const v = isObject(value) ? value : {};
  return {
    theme: v.theme === 'light' || v.theme === 'dark' ? v.theme : prefersDark ? 'dark' : 'light',
    sound: v.sound === true,
    motion: v.motion !== false,
  };
}
export const saveSettings = (store: KeyValueStore | null, s: Settings) => writeJson(store, KEYS.settings, s);
