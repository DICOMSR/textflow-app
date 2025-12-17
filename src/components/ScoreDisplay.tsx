// src/components/ScoreDisplay.tsx

import React from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { Text, ProgressBar } from 'react-native-paper';
import { TextUtils } from '../utils/textUtils';
import { COLORS } from '../constants';

interface ScoreDisplayProps {
  originalScore: number | null;
  modifiedScore: number | null;
  isLoading?: boolean;
}

export const ScoreDisplay: React.FC<ScoreDisplayProps> = ({
  originalScore,
  modifiedScore,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text variant="titleMedium">AIスコアを測定中...</Text>
        <ProgressBar indeterminate color={COLORS.primary} style={styles.loader} />
      </View>
    );
  }

  if (originalScore === null && modifiedScore === null) {
    return null;
  }

  const improvement =
    originalScore !== null && modifiedScore !== null
      ? TextUtils.calculateScoreDifference(originalScore, modifiedScore)
      : null;

  return (
    <View style={styles.container}>
      <Text variant="titleMedium" style={styles.title}>
        AIスコア
      </Text>

      <View style={styles.scoreContainer}>
        {originalScore !== null && (
          <View style={styles.scoreItem}>
            <Text variant="labelMedium" style={styles.scoreLabel}>
              修正前
            </Text>
            <Text
              variant="headlineMedium"
              style={[
                styles.scoreValue,
                { color: TextUtils.getScoreColor(originalScore) },
              ]}
            >
              {originalScore}%
            </Text>
            <ProgressBar
              progress={originalScore / 100}
              color={TextUtils.getScoreColor(originalScore)}
              style={styles.progressBar}
            />
          </View>
        )}

        {modifiedScore !== null && (
          <View style={styles.scoreItem}>
            <Text variant="labelMedium" style={styles.scoreLabel}>
              修正後
            </Text>
            <Text
              variant="headlineMedium"
              style={[
                styles.scoreValue,
                { color: TextUtils.getScoreColor(modifiedScore) },
              ]}
            >
              {modifiedScore}%
            </Text>
            <ProgressBar
              progress={modifiedScore / 100}
              color={TextUtils.getScoreColor(modifiedScore)}
              style={styles.progressBar}
            />
          </View>
        )}
      </View>

      {improvement && (
        <View style={styles.improvementContainer}>
          <Text variant="bodyMedium" style={styles.improvementText}>
            {improvement.improvement ? '↓' : '↑'}{' '}
            {Math.abs(improvement.difference)}ポイント
            {improvement.improvement ? '改善' : '悪化'} (
            {Math.abs(improvement.percentage)}%)
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    marginVertical: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  loader: {
    marginTop: 16,
  },
  title: {
    marginBottom: 16,
    fontWeight: '600',
  },
  scoreContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 16,
  },
  scoreItem: {
    flex: 1,
    alignItems: 'center',
  },
  scoreLabel: {
    marginBottom: 8,
    color: COLORS.placeholder,
  },
  scoreValue: {
    fontWeight: 'bold',
    marginBottom: 8,
  },
  progressBar: {
    width: '100%',
    height: 8,
    borderRadius: 4,
  },
  improvementContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: COLORS.success + '20',
    borderRadius: 8,
    alignItems: 'center',
  },
  improvementText: {
    color: COLORS.success,
    fontWeight: '600',
  },
});
