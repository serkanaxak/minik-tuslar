import type { TopicId } from '../content';

export type GameMode = 'next' | 'letter' | 'levels';
export type Language = 'tr' | 'en' | 'both';
export type VoiceSource = 'files' | 'tts' | 'parent';

export interface ProfileSettings {
  mode: GameMode;
  topics: TopicId[];
  language: Language;
  voice: VoiceSource;
  /** 0-3000 ms */
  cooldownMs: number;
  everyKeyNew: boolean;
  sessionMinutes: number | null;
  wrongKeySound: boolean;
}

export const MIN_COOLDOWN_MS = 0;
export const MAX_COOLDOWN_MS = 3000;

export const DEFAULT_SETTINGS: ProfileSettings = {
  mode: 'next',
  topics: ['animals'],
  language: 'tr',
  voice: 'files',
  cooldownMs: 2000,
  everyKeyNew: false,
  sessionMinutes: 10,
  wrongKeySound: false,
};
