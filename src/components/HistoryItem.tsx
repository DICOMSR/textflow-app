// src/components/HistoryItem.tsx

import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Card, Text, IconButton, Chip } from 'react-native-paper';
import { TextHistory } from '../types';
import { TextUtils } from '../utils/textUtils';
import { COLORS, MODIFICATION_LEVELS } from '../constants';

interface HistoryItemProps {
  item: TextHistory;
  onPress: () => void;
  onToggleFavorite: () => void;
  onCopy: () => void;
  onDelete: () => void;
}

export const HistoryItem: React.FC<HistoryItemProps> = ({
  item,
  onPress,
  onToggleFavorite,
  onCopy,
  onDelete,
}) => {
  const levelInfo = MODIFICATION_LEVELS.find(l => l.level === item.level);
  const scoreDiff = TextUtils.calculateScoreDifference(
    item.originalScore,
    item.modifiedScore
  );

  return (
    <Card style={styles.card} onPress={onPress}>
      <Card.Content>
        {/* ヘッダー */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text variant="bodySmall" style={styles.date}>
              {TextUtils.formatRelativeTime(item.timestamp)}
            </Text>
            <Chip
              icon={() => <Text>{levelInfo?.icon}</Text>}
              compact
              style={styles.levelChip}
            >
              {levelInfo?.label}
            </Chip>
          </View>
          <IconButton
            icon={item.isFavorite ? 'star' : 'star-outline'}
            size={20}
            iconColor={item.isFavorite ? '#FFD700' : COLORS.placeholder}
            onPress={onToggleFavorite}
          />
        </View>

        {/* テキストプレビュー */}
        <Text variant="bodyMedium" style={styles.preview} numberOfLines={3}>
          {TextUtils.truncateText(item.originalText, 150)}
        </Text>

        {/* スコア情報 */}
        <View style={styles.scoreRow}>
          <View style={styles.scoreItem}>
            <Text variant="bodySmall" style={styles.scoreLabel}>
              修正前
            </Text>
            <Text
              variant="titleMedium"
              style={[
                styles.scoreValue,
                { color: TextUtils.getScoreColor(item.originalScore) },
              ]}
            >
              {item.originalScore}%
            </Text>
          </View>

          <View style={styles.arrow}>
            <Text variant="titleMedium">→</Text>
          </View>

          <View style={styles.scoreItem}>
            <Text variant="bodySmall" style={styles.scoreLabel}>
              修正後
            </Text>
            <Text
              variant="titleMedium"
              style={[
                styles.scoreValue,
                { color: TextUtils.getScoreColor(item.modifiedScore) },
              ]}
            >
              {item.modifiedScore}%
            </Text>
          </View>

          <View style={styles.improvement}>
            <Text
              variant="bodySmall"
              style={[
                styles.improvementText,
                {
                  color: scoreDiff.improvement
                    ? COLORS.success
                    : COLORS.error,
                },
              ]}
            >
              {scoreDiff.improvement ? '↓' : '↑'} {Math.abs(scoreDiff.difference)}
            </Text>
          </View>
        </View>

        {/* アクションボタン */}
        <View style={styles.actions}>
          <IconButton
            icon="content-copy"
            size={20}
            onPress={onCopy}
            iconColor={COLORS.primary}
          />
          <IconButton
            icon="delete"
            size={20}
            onPress={onDelete}
            iconColor={COLORS.error}
          />
        </View>
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  date: {
    color: COLORS.placeholder,
  },
  levelChip: {
    height: 24,
  },
  preview: {
    marginBottom: 12,
    lineHeight: 20,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingVertical: 8,
    backgroundColor: COLORS.background,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  scoreItem: {
    alignItems: 'center',
  },
  scoreLabel: {
    color: COLORS.placeholder,
    marginBottom: 4,
  },
  scoreValue: {
    fontWeight: 'bold',
  },
  arrow: {
    marginHorizontal: 8,
  },
  improvement: {
    position: 'absolute',
    right: 8,
    top: -8,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  improvementText: {
    fontWeight: '600',
    fontSize: 12,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 4,
  },
});
