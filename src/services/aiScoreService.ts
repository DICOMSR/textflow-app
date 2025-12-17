// src/services/aiScoreService.ts

import { AIScoreResult } from '../types';

const USERLOCAL_URL = 'https://ai-tool.userlocal.jp/ai_classifier';

export const AIScoreService = {
  /**
   * UserLocalのAI判定APIを使用してスコアを取得
   * 注: このサイトは公式APIを提供していない可能性があるため、
   * 実際の実装ではWebスクレイピングまたは代替手段が必要
   */
  async checkAIScore(text: string): Promise<AIScoreResult> {
    try {
      // TODO: 実際の実装
      // Option 1: UserLocalが公式APIを提供している場合
      // Option 2: Webスクレイピング（利用規約要確認）
      // Option 3: 代替のAI判定サービスを使用

      // 現在はモックデータを返す
      return this.mockAIScore(text);
    } catch (error) {
      console.error('AI Score Error:', error);
      throw new Error('AIスコアの取得に失敗しました');
    }
  },

  /**
   * モックスコア生成（開発用）
   * 実際の実装では削除
   */
  mockAIScore(text: string): AIScoreResult {
    // テキストの特徴からスコアを推定（仮実装）
    let score = 50;

    // AI生成文章の特徴をチェック
    const aiIndicators = [
      /です。.*です。.*です。/g, // 同じ文末の連続
      /について|に関して|において/g, // フォーマルな表現
      /重要です|必要です|大切です/g, // 断定的な表現
      /まず|次に|最後に/g, // 構造的な接続詞
      /考えられます|思われます/g, // 推測表現
    ];

    aiIndicators.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        score += matches.length * 5;
      }
    });

    // 長い文章は高スコア傾向
    const avgSentenceLength =
      text.length / (text.split(/[。.!?]/).length || 1);
    if (avgSentenceLength > 50) {
      score += 10;
    }

    // スコアを0-100に制限
    score = Math.min(100, Math.max(0, score));

    return {
      score: Math.round(score),
      confidence: 0.85,
      timestamp: Date.now(),
    };
  },

  /**
   * Puppeteerを使用したWebスクレイピング実装例
   * （実際には別のサーバーで実行する必要がある）
   */
  async checkAIScoreWithScraping(text: string): Promise<AIScoreResult> {
    // この実装は参考用
    // React Nativeアプリから直接実行することはできない
    // Firebase Cloud Functionsなどのバックエンドが必要

    const endpoint = `${USERLOCAL_URL}/api/check`; // 仮のエンドポイント

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        throw new Error('Failed to check AI score');
      }

      const data = await response.json();

      return {
        score: data.score || 0,
        confidence: data.confidence || 0,
        timestamp: Date.now(),
      };
    } catch (error) {
      console.error('Scraping Error:', error);
      // フォールバックとしてモックを使用
      return this.mockAIScore(text);
    }
  },

  /**
   * 代替AI判定サービスの例
   * GPTZeroやOpenAI's AI Classifier等を使用
   */
  async checkWithAlternativeService(text: string): Promise<AIScoreResult> {
    // GPTZero API などの代替サービスを使用する実装例
    // https://gptzero.me/
    // 商用利用にはライセンスが必要

    try {
      // 代替APIの実装
      throw new Error('Not implemented');
    } catch (error) {
      return this.mockAIScore(text);
    }
  },

  /**
   * スコアの視覚的な説明を取得
   */
  getScoreDescription(score: number): string {
    if (score < 20) return 'ほぼ人間の文章';
    if (score < 40) return '自然な文章';
    if (score < 60) return 'やや機械的';
    if (score < 80) return 'AI生成の可能性あり';
    return 'AI生成の可能性が高い';
  },

  /**
   * スコアの信頼度による推奨アクション
   */
  getRecommendation(score: number, level: 1 | 2 | 3): string {
    if (score < 30) {
      return '良好です。このまま使用できます。';
    } else if (score < 60) {
      if (level < 3) {
        return 'より高いレベルでの修正を試してみてください。';
      }
      return '追加で手動調整を推奨します。';
    } else {
      return '大幅な修正が必要です。レベル3で再度お試しください。';
    }
  },
};
