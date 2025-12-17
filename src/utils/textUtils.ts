// src/utils/textUtils.ts

export const TextUtils = {
  // 文字数カウント
  countCharacters(text: string): number {
    return text.length;
  },

  // テキストの検証
  validateText(text: string, maxLength: number = 5000): {
    isValid: boolean;
    error?: string;
  } {
    if (!text || text.trim().length === 0) {
      return { isValid: false, error: 'テキストを入力してください' };
    }

    if (text.length > maxLength) {
      return {
        isValid: false,
        error: `テキストは${maxLength}文字以内にしてください`,
      };
    }

    return { isValid: true };
  },

  // テキストのトリミング
  trimText(text: string): string {
    return text.trim();
  },

  // プレビュー用の短縮テキスト
  truncateText(text: string, maxLength: number = 100): string {
    if (text.length <= maxLength) {
      return text;
    }
    return text.substring(0, maxLength) + '...';
  },

  // AIスコアの色を取得
  getScoreColor(score: number): string {
    if (score < 30) return '#4caf50'; // 緑（低AIスコア）
    if (score < 60) return '#ff9800'; // オレンジ（中程度）
    return '#f44336'; // 赤（高AIスコア）
  },

  // スコア差分の計算
  calculateScoreDifference(before: number, after: number): {
    difference: number;
    improvement: boolean;
    percentage: number;
  } {
    const difference = before - after;
    const improvement = difference > 0;
    const percentage = before > 0 ? Math.round((difference / before) * 100) : 0;

    return { difference, improvement, percentage };
  },

  // 日時フォーマット
  formatDate(timestamp: number): string {
    const date = new Date(timestamp);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${year}/${month}/${day} ${hours}:${minutes}`;
  },

  // 相対時刻フォーマット
  formatRelativeTime(timestamp: number): string {
    const now = Date.now();
    const diff = now - timestamp;

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'たった今';
    if (minutes < 60) return `${minutes}分前`;
    if (hours < 24) return `${hours}時間前`;
    if (days < 7) return `${days}日前`;

    return this.formatDate(timestamp);
  },

  // ユニークIDの生成
  generateId(): string {
    return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  },
};
