# TextFlow - AI文章自然化アプリ

AI生成文章の不自然さを改善し、より人間らしい自然な表現に修正するモバイルアプリケーションです。

## 🌟 主な機能

- **3段階の修正レベル**: 軽微・標準・大幅から選択可能
- **AIスコア測定**: 修正前後のAI度を比較
- **履歴管理**: 過去の変換履歴を保存・検索
- **お気に入り機能**: 重要な変換結果を保存
- **プレミアムプラン**: 無制限変換、広告なし

## 📱 対応プラットフォーム

- Android
- iOS（将来対応）
- Web（Expo Web経由）

## 🚀 セットアップ

### 前提条件

- Node.js 18以上
- npm または yarn
- Expo CLI
- Android Studio（Android開発用）
- Xcode（iOS開発用、macOS のみ）

### インストール

1. リポジトリのクローン
```bash
git clone <repository-url>
cd textflow-app
```

2. 依存関係のインストール
```bash
npm install
```

3. 環境変数の設定
```bash
cp .env.example .env
```

`.env`ファイルを編集し、Claude API キーを設定:
```
EXPO_PUBLIC_CLAUDE_API_KEY=your_actual_api_key_here
```

### Claude API キーの取得

1. [Anthropic Console](https://console.anthropic.com/) にアクセス
2. アカウントを作成/ログイン
3. API Keys セクションから新しいキーを作成
4. キーを`.env`ファイルに貼り付け

### 開発サーバーの起動

```bash
# Expo開発サーバーの起動
npm start

# Androidエミュレーターで起動
npm run android

# iOSシミュレーターで起動（macOSのみ）
npm run ios

# Webブラウザで起動
npm run web
```

## 📁 プロジェクト構造

```
textflow-app/
├── src/
│   ├── components/      # 再利用可能なUIコンポーネント
│   │   ├── HistoryItem.tsx
│   │   ├── LevelSelector.tsx
│   │   ├── ScoreDisplay.tsx
│   │   └── TextInputArea.tsx
│   ├── screens/         # 画面コンポーネント
│   │   ├── HomeScreen.tsx
│   │   ├── HistoryScreen.tsx
│   │   └── SettingsScreen.tsx
│   ├── services/        # 外部API連携
│   │   ├── claudeService.ts
│   │   └── aiScoreService.ts
│   ├── utils/           # ユーティリティ関数
│   │   ├── storage.ts
│   │   └── textUtils.ts
│   ├── navigation/      # ナビゲーション設定
│   │   └── AppNavigator.tsx
│   ├── constants/       # 定数定義
│   │   └── index.ts
│   └── types/           # TypeScript型定義
│       └── index.ts
├── assets/              # 画像・アイコン
├── docs/                # ドキュメント
│   └── PROJECT_DESIGN.md
├── App.js               # エントリーポイント
├── package.json
└── .env.example         # 環境変数テンプレート
```

## 🔧 技術スタック

### フロントエンド
- **React Native** (Expo SDK 50+)
- **React Navigation** - ナビゲーション
- **React Native Paper** - Material Design UI
- **AsyncStorage** - ローカルストレージ
- **Expo Clipboard** - クリップボード操作

### バックエンド・API
- **Anthropic Claude API** - テキスト自然化
- **UserLocal AI判定API** - AIスコア測定（予定）

### 開発ツール
- **TypeScript** - 型安全性
- **ESLint** - コード品質
- **Prettier** - コードフォーマット

## 📝 使用方法

### 基本的な使い方

1. **テキスト入力**: ホーム画面でAI生成文章を入力
2. **レベル選択**: 修正レベル（軽微・標準・大幅）を選択
3. **オプション**: 必要に応じて「ばらつきを追加」を有効化
4. **変換実行**: 「自然な文章に変換」ボタンをタップ
5. **結果確認**: 修正後の文章とAIスコアを確認
6. **コピー**: 修正後の文章をクリップボードにコピー

### 履歴管理

- **検索**: 検索バーでキーワード検索
- **フィルター**: すべて/お気に入りで絞り込み
- **ソート**: 日付/スコア/お気に入りで並び替え
- **詳細表示**: アイテムをタップで詳細を表示
- **お気に入り**: ★ボタンでお気に入りに追加

### プレミアム機能

無料版の制限:
- 1日5回まで変換可能
- バナー広告表示
- 履歴30日間保存

プレミアム版（480円/月）:
- 無制限の変換回数
- 広告なし
- 履歴無期限保存
- 優先処理

## 🔐 プライバシー・セキュリティ

- ユーザーデータはローカルストレージに保存
- API通信はHTTPS経由で暗号化
- APIキーは環境変数で管理
- 個人情報は収集しません

## 📦 ビルド・リリース

### Android APKのビルド

```bash
# EAS Buildを使用（推奨）
eas build --platform android --profile preview

# ローカルビルド
npx expo prebuild
cd android
./gradlew assembleRelease
```

### Google Play Storeへの公開

1. Google Play Console でアプリを登録
2. ストアリスティングの作成
   - アプリ名: TextFlow
   - カテゴリ: ツール / 生産性
   - スクリーンショット、説明文を準備
3. APK/AABをアップロード
4. コンテンツレーティングを取得
5. 審査に提出

### 必要なアセット

- アプリアイコン (512x512px)
- フィーチャーグラフィック (1024x500px)
- スクリーンショット (最低2枚)
- プライバシーポリシーURL
- 利用規約URL

## 🐛 トラブルシューティング

### APIエラーが発生する

- `.env`ファイルにAPIキーが正しく設定されているか確認
- Claude APIの利用制限を確認
- ネットワーク接続を確認

### ビルドエラー

```bash
# キャッシュのクリア
npm start -- --reset-cache

# node_modulesの再インストール
rm -rf node_modules
npm install

# Expo CLIの更新
npm install -g expo-cli
```

### Android エミュレーターが起動しない

- Android Studioで仮想デバイスが作成されているか確認
- AVD Managerで仮想デバイスを起動
- `adb devices`でデバイスが認識されているか確認

## 🚧 今後の開発予定

- [ ] iOS版のリリース
- [ ] UserLocal AI判定APIの統合
- [ ] Firebase統合（バックエンド）
- [ ] Google AdMob統合（広告）
- [ ] アプリ内課金の実装
- [ ] バッチ処理機能
- [ ] AI連携機能（ChatGPT, Claude等）
- [ ] テーマカスタマイズ
- [ ] 多言語対応

## 📄 ライセンス

このプロジェクトは個人開発プロジェクトです。
商用利用については別途ライセンス契約が必要です。

## 👤 作成者

Ryosuke

## 🤝 コントリビューション

現在、コントリビューションは受け付けていません。

## 📞 サポート

質問や不具合報告は以下へ:
- Email: support@textflow.app (準備中)
- GitHub Issues: (準備中)

## ⚠️ 免責事項

このアプリは文章の品質向上を目的としています。
学術不正や不適切な用途での使用は禁止されています。
利用者は各自の責任でアプリを使用してください。

---

© 2024 TextFlow. All rights reserved.
