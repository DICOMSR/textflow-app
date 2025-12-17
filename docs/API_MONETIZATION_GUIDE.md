# API統合・マネタイズガイド

## 🔌 API統合

### 1. Claude API（Anthropic）

#### セットアップ
1. [Anthropic Console](https://console.anthropic.com/)でアカウント作成
2. APIキーを生成
3. `.env`ファイルに設定

#### 料金体系（2024年12月時点）
- **Claude Sonnet 4**: 入力$3/MTok, 出力$15/MTok
- **無料枠**: なし（従量課金のみ）
- **推定コスト**: 1変換あたり約0.5-2円

#### コスト最適化
```typescript
// src/services/claudeService.ts

// 1. max_tokensを適切に設定
max_tokens: Math.min(text.length * 2, 4000)

// 2. キャッシュの実装
const cachedResults = await getCachedResult(text, level);
if (cachedResults) return cachedResults;

// 3. バッチ処理
const results = await Promise.all(
  texts.map(text => naturalizeText(text))
);
```

#### エラーハンドリング
```typescript
try {
  const response = await fetch(CLAUDE_API_URL, {...});
  
  if (response.status === 429) {
    // レート制限
    throw new Error('しばらく待ってから再試行してください');
  }
  
  if (response.status === 401) {
    // 認証エラー
    throw new Error('APIキーが無効です');
  }
  
  if (response.status === 500) {
    // サーバーエラー
    throw new Error('サービスが一時的に利用できません');
  }
} catch (error) {
  // ネットワークエラー等の処理
}
```

### 2. UserLocal AI判定API

#### Option A: 公式APIの使用（推奨）
現在、UserLocalは公式APIを提供していない可能性があるため、直接問い合わせが必要。

```typescript
// 公式APIが提供された場合の実装例
const checkAIScore = async (text: string) => {
  const response = await fetch('https://api.userlocal.jp/ai-check', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${USERLOCAL_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text }),
  });
  
  const data = await response.json();
  return data.score;
};
```

#### Option B: Firebase Cloud Functions経由でスクレイピング

**Firebase Functions実装例:**
```javascript
// functions/index.js
const functions = require('firebase-functions');
const puppeteer = require('puppeteer');

exports.checkAIScore = functions.https.onCall(async (data, context) => {
  const { text } = data;
  
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  try {
    await page.goto('https://ai-tool.userlocal.jp/ai_classifier');
    await page.type('#text-input', text);
    await page.click('#submit-button');
    await page.waitForSelector('.result-score');
    
    const score = await page.$eval('.result-score', el => el.textContent);
    
    await browser.close();
    return { score: parseInt(score) };
  } catch (error) {
    await browser.close();
    throw new functions.https.HttpsError('internal', error.message);
  }
});
```

**React Native側の呼び出し:**
```typescript
import { getFunctions, httpsCallable } from 'firebase/functions';

const functions = getFunctions();
const checkAIScore = httpsCallable(functions, 'checkAIScore');

const result = await checkAIScore({ text: userText });
const score = result.data.score;
```

⚠️ **注意**: Webスクレイピングは利用規約違反の可能性があります。必ず事前確認を！

#### Option C: 代替AI検出サービス

##### GPTZero API
```typescript
const checkWithGPTZero = async (text: string) => {
  const response = await fetch('https://api.gptzero.me/v2/predict/text', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GPTZERO_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ document: text }),
  });
  
  const data = await response.json();
  return data.documents[0].completely_generated_prob * 100;
};
```

##### Copyleaks API
```typescript
const checkWithCopyleaks = async (text: string) => {
  // Copyleaks AI Content Detector API
  // https://api.copyleaks.com/
};
```

### 3. Firebase統合（推奨）

#### セットアップ
```bash
npm install firebase
npx expo install expo-dev-client
```

#### 設定ファイル
```typescript
// src/config/firebase.ts
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: "textflow-app.firebaseapp.com",
  projectId: "textflow-app",
  storageBucket: "textflow-app.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:android:abcdef"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
```

#### 履歴の同期
```typescript
// src/services/firebaseService.ts
import { collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';

export const syncHistory = async (userId: string, history: TextHistory[]) => {
  const historyRef = collection(db, 'users', userId, 'history');
  
  for (const item of history) {
    await addDoc(historyRef, item);
  }
};

export const fetchHistory = async (userId: string) => {
  const q = query(collection(db, 'users', userId, 'history'));
  const snapshot = await getDocs(q);
  
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};
```

## 💰 マネタイズ戦略

### 1. Google AdMob（広告収益）

#### セットアップ
```bash
npm install react-native-google-mobile-ads
npx expo prebuild
```

#### AdMob実装
```typescript
// src/components/BannerAd.tsx
import React, { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';

const adUnitId = __DEV__ 
  ? TestIds.BANNER 
  : Platform.select({
      ios: 'ca-app-pub-xxxxx/xxxxx',
      android: 'ca-app-pub-xxxxx/xxxxx',
    });

export const AdBanner = () => {
  const [settings, setSettings] = useState({ isPremium: false });

  useEffect(() => {
    loadSettings();
  }, []);

  if (settings.isPremium) return null;

  return (
    <BannerAd
      unitId={adUnitId}
      size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
      requestOptions={{
        requestNonPersonalizedAdsOnly: true,
      }}
    />
  );
};
```

#### 収益予測
- **eCPM**: 100-500円（日本市場平均）
- **表示回数**: 1,000回/日
- **月間収益**: 3,000-15,000円（DAU 100ユーザー想定）

### 2. アプリ内課金（プレミアムプラン）

#### React Native IAPのセットアップ
```bash
npm install react-native-iap
```

#### 実装例
```typescript
// src/services/iapService.ts
import * as RNIap from 'react-native-iap';

const productIds = Platform.select({
  ios: ['com.textflow.premium.monthly'],
  android: ['premium_monthly'],
});

export const IAPService = {
  async initConnection() {
    await RNIap.initConnection();
  },

  async getProducts() {
    const products = await RNIap.getProducts(productIds);
    return products;
  },

  async purchaseProduct(productId: string) {
    try {
      const purchase = await RNIap.requestPurchase(productId);
      
      // サーバーで購入を検証
      await verifyPurchase(purchase);
      
      // プレミアムステータスを有効化
      await StorageService.saveSettings({ 
        ...settings, 
        isPremium: true 
      });
      
      return purchase;
    } catch (error) {
      console.error('Purchase failed:', error);
      throw error;
    }
  },

  async restorePurchases() {
    const purchases = await RNIap.getAvailablePurchases();
    
    if (purchases.length > 0) {
      // プレミアムステータスを復元
      await StorageService.saveSettings({ 
        ...settings, 
        isPremium: true 
      });
    }
  }
};
```

#### Google Play Billing設定
1. Google Play Consoleで商品を作成
   - 商品ID: `premium_monthly`
   - 価格: ¥480
   - サブスクリプション期間: 1ヶ月
2. テスト用ライセンステスターを追加
3. アプリに署名を追加

#### 収益予測
- **ユーザー数**: 1,000 MAU
- **転換率**: 5% = 50人
- **月額**: 480円
- **月間収益**: 24,000円
- **年間収益**: 288,000円

### 3. 段階的マネタイズプラン

#### Phase 1: 無料版のみ（0-3ヶ月）
- 広告なし
- 機能制限のみ（日5回）
- ユーザー獲得に注力
- **目標**: 1,000 MAU

#### Phase 2: 広告導入（3-6ヶ月）
- バナー広告追加
- ユーザーフィードバック収集
- **目標**: 3,000 MAU, 月5,000円収益

#### Phase 3: プレミアムプラン（6-12ヶ月）
- アプリ内課金実装
- プレミアム限定機能追加
- **目標**: 5,000 MAU, 月30,000円収益

#### Phase 4: エンタープライズプラン（12ヶ月以降）
- API提供
- チーム向けプラン
- **目標**: 10,000 MAU, 月100,000円収益

## 📊 コスト試算

### 月間コスト（1,000 MAU想定）

#### API コスト
- Claude API: 約20,000円（1ユーザー20回利用想定）
- 代替AI判定API: 約10,000円
- **合計**: 30,000円

#### インフラコスト
- Firebase: 無料枠内
- ホスティング: 約1,000円
- **合計**: 1,000円

#### その他
- Google Play登録料: $25（初回のみ）
- Apple Developer: $99/年（iOS対応時）

### 損益分岐点
- **月間総コスト**: 約31,000円
- **必要収益**: 31,000円
- **必要プレミアムユーザー**: 65人（480円×65 = 31,200円）
- **転換率**: 6.5%（1,000ユーザー中65人）

### 収益化戦略
1. 初期は広告収益で運用コストをカバー
2. ユーザー数拡大に注力（10,000 MAU目標）
3. プレミアム転換率3-5%を目指す
4. 年間収益100万円を目標

## 🔐 セキュリティとコンプライアンス

### APIキーの保護
- 環境変数で管理
- クライアント側で直接呼び出さない
- Firebase Cloud Functions経由で呼び出し

### データプライバシー
- GDPR準拠
- 個人情報の最小化
- ユーザーによるデータ削除機能

### 利用規約
- 学術不正への使用禁止を明記
- 適切な用途での使用を推奨
- 免責事項の明確化

---

このガイドに従って、収益性の高いアプリを構築しましょう！
