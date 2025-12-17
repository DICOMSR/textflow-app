// src/screens/HomeScreen.tsx

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { Button, Switch, Text, Portal, Dialog } from 'react-native-paper';
import * as Clipboard from 'expo-clipboard';

import { TextInputArea } from '../components/TextInputArea';
import { LevelSelector } from '../components/LevelSelector';
import { ScoreDisplay } from '../components/ScoreDisplay';
import { ClaudeService } from '../services/claudeService';
import { AIScoreService } from '../services/aiScoreService';
import { StorageService } from '../utils/storage';
import { TextUtils } from '../utils/textUtils';
import { COLORS, FREE_DAILY_LIMIT } from '../constants';
import { TextHistory } from '../types';

export const HomeScreen: React.FC = () => {
  const [originalText, setOriginalText] = useState('');
  const [modifiedText, setModifiedText] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<1 | 2 | 3>(2);
  const [addVariation, setAddVariation] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [originalScore, setOriginalScore] = useState<number | null>(null);
  const [modifiedScore, setModifiedScore] = useState<number | null>(null);
  const [scoringStatus, setScoringStatus] = useState<
    'idle' | 'scoring-original' | 'scoring-modified'
  >('idle');
  const [showLimitDialog, setShowLimitDialog] = useState(false);

  const handleNaturalizeText = async () => {
    // テキスト検証
    const validation = TextUtils.validateText(originalText);
    if (!validation.isValid) {
      Alert.alert('エラー', validation.error);
      return;
    }

    // 日次制限チェック
    const settings = await StorageService.getSettings();
    if (!settings.isPremium) {
      const dailyCount = await StorageService.getDailyCount();
      if (dailyCount >= FREE_DAILY_LIMIT) {
        setShowLimitDialog(true);
        return;
      }
    }

    setIsProcessing(true);
    setModifiedText('');
    setOriginalScore(null);
    setModifiedScore(null);

    try {
      // Step 1: 元のテキストのAIスコア測定
      setScoringStatus('scoring-original');
      const originalScoreResult = await AIScoreService.checkAIScore(
        originalText
      );
      setOriginalScore(originalScoreResult.score);

      // Step 2: テキストの自然化
      setScoringStatus('idle');
      const naturalizedText = await ClaudeService.naturalizeText({
        text: originalText,
        level: selectedLevel,
        addVariation,
      });
      setModifiedText(naturalizedText);

      // Step 3: 修正後のテキストのAIスコア測定
      setScoringStatus('scoring-modified');
      const modifiedScoreResult = await AIScoreService.checkAIScore(
        naturalizedText
      );
      setModifiedScore(modifiedScoreResult.score);

      // 履歴に保存
      const historyItem: TextHistory = {
        id: TextUtils.generateId(),
        originalText,
        modifiedText: naturalizedText,
        level: selectedLevel,
        addVariation,
        originalScore: originalScoreResult.score,
        modifiedScore: modifiedScoreResult.score,
        timestamp: Date.now(),
      };

      await StorageService.addHistoryItem(historyItem);

      // 日次カウントを増加
      if (!settings.isPremium) {
        await StorageService.incrementDailyCount();
      }
    } catch (error) {
      Alert.alert(
        'エラー',
        error instanceof Error
          ? error.message
          : '処理中にエラーが発生しました'
      );
    } finally {
      setIsProcessing(false);
      setScoringStatus('idle');
    }
  };

  const handleCopyModifiedText = async () => {
    if (modifiedText) {
      await Clipboard.setStringAsync(modifiedText);
      Alert.alert('コピー完了', 'クリップボードにコピーしました');
    }
  };

  const handleClear = () => {
    Alert.alert('クリア', 'すべての入力をクリアしますか?', [
      { text: 'キャンセル', style: 'cancel' },
      {
        text: 'クリア',
        style: 'destructive',
        onPress: () => {
          setOriginalText('');
          setModifiedText('');
          setOriginalScore(null);
          setModifiedScore(null);
        },
      },
    ]);
  };

  const isScoring = scoringStatus !== 'idle';

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.content}>
          {/* 元のテキスト入力 */}
          <TextInputArea
            value={originalText}
            onChangeText={setOriginalText}
            placeholder="AI生成された文章を入力してください..."
            label="元の文章"
            onClear={() => setOriginalText('')}
          />

          {/* レベル選択 */}
          <LevelSelector
            selectedLevel={selectedLevel}
            onLevelChange={setSelectedLevel}
          />

          {/* オプション */}
          <View style={styles.optionRow}>
            <Text variant="bodyMedium">ばらつきを追加</Text>
            <Switch
              value={addVariation}
              onValueChange={setAddVariation}
              color={COLORS.primary}
            />
          </View>

          {/* 変換ボタン */}
          <Button
            mode="contained"
            onPress={handleNaturalizeText}
            loading={isProcessing}
            disabled={isProcessing || !originalText.trim()}
            style={styles.convertButton}
            icon="wand-magic-sparkles"
          >
            {isProcessing ? '処理中...' : '自然な文章に変換'}
          </Button>

          {/* AIスコア表示 */}
          <ScoreDisplay
            originalScore={originalScore}
            modifiedScore={modifiedScore}
            isLoading={isScoring}
          />

          {/* 修正後のテキスト */}
          {modifiedText && (
            <>
              <TextInputArea
                value={modifiedText}
                onChangeText={setModifiedText}
                placeholder=""
                label="修正後の文章"
                showCharCount={false}
              />

              {/* アクションボタン */}
              <View style={styles.actionButtons}>
                <Button
                  mode="outlined"
                  onPress={handleCopyModifiedText}
                  icon="content-copy"
                  style={styles.actionButton}
                >
                  コピー
                </Button>
                <Button
                  mode="outlined"
                  onPress={handleClear}
                  icon="delete"
                  style={styles.actionButton}
                >
                  クリア
                </Button>
              </View>
            </>
          )}
        </View>
      </ScrollView>

      {/* 制限ダイアログ */}
      <Portal>
        <Dialog
          visible={showLimitDialog}
          onDismiss={() => setShowLimitDialog(false)}
        >
          <Dialog.Title>日次制限に達しました</Dialog.Title>
          <Dialog.Content>
            <Text variant="bodyMedium">
              無料版は1日{FREE_DAILY_LIMIT}回まで変換可能です。
              {'\n\n'}
              プレミアムプランにアップグレードすると無制限で使用できます。
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowLimitDialog(false)}>閉じる</Button>
            <Button
              onPress={() => {
                setShowLimitDialog(false);
                // TODO: プレミアム画面に遷移
              }}
            >
              プレミアムを見る
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    padding: 16,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  convertButton: {
    marginVertical: 16,
    paddingVertical: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  actionButton: {
    flex: 1,
  },
});
