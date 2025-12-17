// src/screens/SettingsScreen.tsx

import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, Linking } from 'react-native';
import {
  List,
  Switch,
  Button,
  Divider,
  Text,
  Portal,
  Dialog,
} from 'react-native-paper';
import { StorageService } from '../utils/storage';
import { UserSettings } from '../types';
import { COLORS, PREMIUM_PRICE, FREE_DAILY_LIMIT } from '../constants';

export const SettingsScreen: React.FC = () => {
  const [settings, setSettings] = useState<UserSettings>({
    autoSave: true,
    historyRetentionDays: 30,
    dailyLimit: FREE_DAILY_LIMIT,
    isPremium: false,
  });
  const [dailyCount, setDailyCount] = useState(0);
  const [showPremiumDialog, setShowPremiumDialog] = useState(false);
  const [showAboutDialog, setShowAboutDialog] = useState(false);

  useEffect(() => {
    loadSettings();
    loadDailyCount();
  }, []);

  const loadSettings = async () => {
    const loadedSettings = await StorageService.getSettings();
    setSettings(loadedSettings);
  };

  const loadDailyCount = async () => {
    const count = await StorageService.getDailyCount();
    setDailyCount(count);
  };

  const updateSetting = async <K extends keyof UserSettings>(
    key: K,
    value: UserSettings[K]
  ) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    await StorageService.saveSettings(newSettings);
  };

  const handleClearHistory = () => {
    Alert.alert(
      '履歴を削除',
      'すべての履歴を削除しますか？この操作は取り消せません。',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '削除',
          style: 'destructive',
          onPress: async () => {
            await StorageService.saveHistory([]);
            Alert.alert('完了', '履歴を削除しました');
          },
        },
      ]
    );
  };

  const handleClearAllData = () => {
    Alert.alert(
      'すべてのデータを削除',
      '履歴、設定などすべてのデータを削除しますか？この操作は取り消せません。',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '削除',
          style: 'destructive',
          onPress: async () => {
            await StorageService.clearAllData();
            await loadSettings();
            await loadDailyCount();
            Alert.alert('完了', 'すべてのデータを削除しました');
          },
        },
      ]
    );
  };

  const handleUpgradeToPremium = () => {
    setShowPremiumDialog(true);
    // TODO: 実際の課金処理を実装
  };

  const handleOpenPrivacyPolicy = () => {
    // TODO: プライバシーポリシーのURLを設定
    Alert.alert('情報', 'プライバシーポリシーは準備中です');
  };

  const handleOpenTerms = () => {
    // TODO: 利用規約のURLを設定
    Alert.alert('情報', '利用規約は準備中です');
  };

  const handleSendFeedback = () => {
    const email = 'support@textflow.app'; // TODO: 実際のメールアドレスに変更
    const subject = 'TextFlow フィードバック';
    const body = 'フィードバック内容をこちらに記入してください。';

    Linking.openURL(
      `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* アカウント */}
      <List.Section>
        <List.Subheader>アカウント</List.Subheader>

        {!settings.isPremium ? (
          <List.Item
            title="プレミアムにアップグレード"
            description={`無制限変換、広告なし - ${PREMIUM_PRICE}`}
            left={props => <List.Icon {...props} icon="crown" />}
            right={props => <List.Icon {...props} icon="chevron-right" />}
            onPress={handleUpgradeToPremium}
            style={styles.premiumItem}
          />
        ) : (
          <List.Item
            title="プレミアム会員"
            description="ご利用ありがとうございます"
            left={props => <List.Icon {...props} icon="crown" color="#FFD700" />}
          />
        )}

        {!settings.isPremium && (
          <List.Item
            title="本日の利用回数"
            description={`${dailyCount} / ${FREE_DAILY_LIMIT}回`}
            left={props => <List.Icon {...props} icon="counter" />}
          />
        )}
      </List.Section>

      <Divider />

      {/* 履歴設定 */}
      <List.Section>
        <List.Subheader>履歴</List.Subheader>

        <List.Item
          title="自動保存"
          description="変換結果を自動的に履歴に保存"
          left={props => <List.Icon {...props} icon="content-save-auto" />}
          right={() => (
            <Switch
              value={settings.autoSave}
              onValueChange={value => updateSetting('autoSave', value)}
              color={COLORS.primary}
            />
          )}
        />

        <List.Item
          title="保存期間"
          description={`${settings.historyRetentionDays}日間保存`}
          left={props => <List.Icon {...props} icon="calendar-clock" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={() =>
            Alert.alert('情報', '保存期間の変更は今後のアップデートで追加予定です')
          }
        />

        <List.Item
          title="履歴を削除"
          description="すべての履歴を削除します"
          left={props => <List.Icon {...props} icon="delete-sweep" />}
          onPress={handleClearHistory}
        />
      </List.Section>

      <Divider />

      {/* 表示設定 */}
      <List.Section>
        <List.Subheader>表示</List.Subheader>

        <List.Item
          title="テーマ"
          description="ライト"
          left={props => <List.Icon {...props} icon="palette" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={() =>
            Alert.alert('情報', 'テーマ変更は今後のアップデートで追加予定です')
          }
          disabled
        />
      </List.Section>

      <Divider />

      {/* その他 */}
      <List.Section>
        <List.Subheader>その他</List.Subheader>

        <List.Item
          title="利用規約"
          left={props => <List.Icon {...props} icon="file-document" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={handleOpenTerms}
        />

        <List.Item
          title="プライバシーポリシー"
          left={props => <List.Icon {...props} icon="shield-account" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={handleOpenPrivacyPolicy}
        />

        <List.Item
          title="フィードバックを送信"
          left={props => <List.Icon {...props} icon="email" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={handleSendFeedback}
        />

        <List.Item
          title="このアプリについて"
          left={props => <List.Icon {...props} icon="information" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => setShowAboutDialog(true)}
        />

        <List.Item
          title="バージョン"
          description="1.0.0"
          left={props => <List.Icon {...props} icon="information-outline" />}
        />
      </List.Section>

      <Divider />

      {/* 危険な操作 */}
      <List.Section>
        <List.Subheader>危険な操作</List.Subheader>

        <List.Item
          title="すべてのデータを削除"
          description="履歴、設定などすべてのデータを削除します"
          left={props => <List.Icon {...props} icon="alert" color={COLORS.error} />}
          onPress={handleClearAllData}
          titleStyle={{ color: COLORS.error }}
        />
      </List.Section>

      <View style={styles.footer}>
        <Text variant="bodySmall" style={styles.footerText}>
          TextFlow - AI文章自然化ツール
        </Text>
        <Text variant="bodySmall" style={styles.footerText}>
          © 2024 All rights reserved
        </Text>
      </View>

      {/* プレミアムダイアログ */}
      <Portal>
        <Dialog
          visible={showPremiumDialog}
          onDismiss={() => setShowPremiumDialog(false)}
        >
          <Dialog.Title>プレミアムプラン</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyLarge" style={styles.premiumPrice}>
              {PREMIUM_PRICE}
            </Text>

            <View style={styles.featureList}>
              <View style={styles.featureItem}>
                <Text>✓ 無制限の変換回数</Text>
              </View>
              <View style={styles.featureItem}>
                <Text>✓ 広告なし</Text>
              </View>
              <View style={styles.featureItem}>
                <Text>✓ 履歴の無期限保存</Text>
              </View>
              <View style={styles.featureItem}>
                <Text>✓ 優先処理</Text>
              </View>
              <View style={styles.featureItem}>
                <Text>✓ バッチ処理機能（今後実装）</Text>
              </View>
            </View>

            <Text variant="bodySmall" style={styles.premiumNote}>
              ※ 課金機能は現在開発中です
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowPremiumDialog(false)}>閉じる</Button>
            <Button
              mode="contained"
              onPress={() => {
                setShowPremiumDialog(false);
                Alert.alert('準備中', '課金機能は現在開発中です');
              }}
            >
              アップグレード
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* アバウトダイアログ */}
      <Portal>
        <Dialog
          visible={showAboutDialog}
          onDismiss={() => setShowAboutDialog(false)}
        >
          <Dialog.Title>TextFlowについて</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium" style={styles.aboutText}>
              TextFlowは、AI生成文章の不自然さを改善し、より人間らしい自然な表現に修正するツールです。
            </Text>

            <Text variant="bodyMedium" style={styles.aboutText}>
              【主な機能】
            </Text>
            <Text variant="bodySmall" style={styles.aboutText}>
              • 3段階の修正レベル選択{'\n'}
              • AIスコアの測定と比較{'\n'}
              • 変換履歴の管理{'\n'}
              • お気に入り機能
            </Text>

            <Text variant="bodyMedium" style={styles.aboutText}>
              【使用上の注意】
            </Text>
            <Text variant="bodySmall" style={styles.aboutText}>
              本アプリは文章の品質向上を目的としています。学術不正や不適切な用途での使用は禁止されています。
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowAboutDialog(false)}>閉じる</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  premiumItem: {
    backgroundColor: COLORS.primary + '10',
  },
  footer: {
    padding: 32,
    alignItems: 'center',
  },
  footerText: {
    color: COLORS.placeholder,
    marginVertical: 2,
  },
  premiumPrice: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.primary,
    textAlign: 'center',
    marginBottom: 24,
  },
  featureList: {
    marginVertical: 16,
  },
  featureItem: {
    paddingVertical: 8,
  },
  premiumNote: {
    marginTop: 16,
    color: COLORS.placeholder,
    textAlign: 'center',
  },
  aboutText: {
    marginBottom: 12,
    lineHeight: 20,
  },
});
