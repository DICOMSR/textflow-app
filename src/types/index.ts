// src/types/index.ts

export interface TextHistory {
  id: string;
  originalText: string;
  modifiedText: string;
  level: 1 | 2 | 3;
  addVariation: boolean;
  originalScore: number;
  modifiedScore: number;
  timestamp: number;
  isFavorite?: boolean;
}

export interface ModificationLevel {
  level: 1 | 2 | 3;
  label: string;
  description: string;
}

export interface AIScoreResult {
  score: number;
  confidence: number;
  timestamp: number;
}

export interface UserSettings {
  autoSave: boolean;
  historyRetentionDays: number;
  dailyLimit: number;
  isPremium: boolean;
}

export type RootStackParamList = {
  Home: undefined;
  History: undefined;
  Settings: undefined;
};
