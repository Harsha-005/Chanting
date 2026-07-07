import { Language } from "./translations";

export type ActiveTab = "home" | "satsang" | "japa" | "history" | "settings";

export type ChantType = "Hare Krishna" | "Shree Rama" | "Om Namo Bhagavate";

export interface JapaRecord {
  id: string;
  date: string;
  chantType: ChantType;
  count: number;
  malas: number;
  durationSeconds: number;
  note?: string;
}

export interface DailyGoalSettings {
  countGoal: number;
  malasGoal: number;
}

export interface AudioSoundStyle {
  id: "tibetan" | "temple" | "none";
  name: string;
}

export interface Sloka {
  verse: string;
  transliteration: string;
  reference: string;
  verseTelugu?: string;
  verseEnglish?: string;
  english: {
    translation: string;
    explanation: string;
  };
  telugu: {
    translation: string;
    explanation: string;
  };
}
