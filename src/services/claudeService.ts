// src/services/claudeService.ts

const CLAUDE_API_KEY = process.env.EXPO_PUBLIC_CLAUDE_API_KEY || '';
const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages';

export interface NaturalizeTextParams {
  text: string;
  level: 1 | 2 | 3;
  addVariation: boolean;
}

export const ClaudeService = {
  async naturalizeText(params: NaturalizeTextParams): Promise<string> {
    const { text, level, addVariation } = params;

    const systemPrompt = this.buildSystemPrompt(level, addVariation);

    try {
      const response = await fetch(CLAUDE_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': CLAUDE_API_KEY,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 4000,
          messages: [
            {
              role: 'user',
              content: text,
            },
          ],
          system: systemPrompt,
        }),
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      return data.content[0].text;
    } catch (error) {
      console.error('Claude API Error:', error);
      throw new Error('文章の自然化に失敗しました。もう一度お試しください。');
    }
  },

  buildSystemPrompt(level: 1 | 2 | 3, addVariation: boolean): string {
    const basePrompt = `あなたは文章の自然さを向上させる専門家です。
与えられた文章を以下の目標に従って修正してください。

【主要目標】
- AI生成特有の硬さや不自然さを除去
- より人間らしい自然な日本語表現に変換
- 文章の意味と情報は完全に保持
- 文脈に応じた適切な言い回しを使用`;

    const levelInstructions = {
      1: `
【修正レベル: 軽微】
- 最小限の変更に留める
- 明らかに不自然な表現のみ修正
- 文体と構造はほぼ維持
- 語尾の調整程度`,
      2: `
【修正レベル: 標準】
- 適度な自然化を行う
- 硬い表現を柔らかく
- 文章のリズムを改善
- より口語的で読みやすく`,
      3: `
【修正レベル: 大幅】
- 大きく表現を変更
- 完全に言い換える
- 文章構造も再構成
- 個性的で自然な表現に`,
    };

    const variationInstruction = addVariation
      ? `
【追加指示: ばらつきを追加】
- 適度な言葉の揺れを含める
- 時々カジュアルな表現を混ぜる
- 文章の長さにメリハリをつける
- 完璧すぎない自然さを演出`
      : '';

    const outputFormat = `
【出力形式】
- 修正後の文章のみを出力
- 説明や前置きは一切不要
- 元の文章の段落構造は保持`;

    return basePrompt + levelInstructions[level] + variationInstruction + outputFormat;
  },

  // APIキーの検証
  validateApiKey(): boolean {
    return CLAUDE_API_KEY.length > 0;
  },
};
