// src/constants/index.ts

export const MODIFICATION_LEVELS = [
  {
    level: 1 as const,
    label: '軽微',
    description: '最小限の表現調整',
    icon: '🔹'
  },
  {
    level: 2 as const,
    label: '標準',
    description: '自然な言い回しに変更',
    icon: '🔸'
  },
  {
    level: 3 as const,
    label: '大幅',
    description: '大きく表現を変更',
    icon: '🔶'
  }
];

export const COLORS = {
  primary: '#6200ee',
  secondary: '#03dac6',
  error: '#b00020',
  background: '#ffffff',
  surface: '#ffffff',
  text: '#000000',
  disabled: '#9e9e9e',
  placeholder: '#757575',
  backdrop: 'rgba(0, 0, 0, 0.5)',
  success: '#4caf50',
  warning: '#ff9800',
};

export const FREE_DAILY_LIMIT = 5;
export const MAX_TEXT_LENGTH = 5000;
export const HISTORY_RETENTION_DAYS_FREE = 30;
export const MAX_HISTORY_ITEMS = 50;

export const API_ENDPOINTS = {
  CLAUDE: 'https://api.anthropic.com/v1/messages',
  USERLOCAL: 'https://ai-tool.userlocal.jp/ai_classifier',
};

export const PREMIUM_PRICE = '480円/月';
