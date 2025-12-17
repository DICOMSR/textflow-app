// src/screens/HistoryScreen.tsx

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  Alert,
  RefreshControl,
} from 'react-native';
import {
  Searchbar,
  Text,
  FAB,
  Portal,
  Dialog,
  Button,
  SegmentedButtons,
} from 'react-native-paper';
import * as Clipboard from 'expo-clipboard';
import { useFocusEffect } from '@react-navigation/native';

import { HistoryItem } from '../components/HistoryItem';
import { StorageService } from '../utils/storage';
import { TextUtils } from '../utils/textUtils';
import { TextHistory } from '../types';
import { COLORS } from '../constants';

type SortType = 'date' | 'score' | 'favorite';
type FilterType = 'all' | 'favorite';

export const HistoryScreen: React.FC = () => {
  const [history, setHistory] = useState<TextHistory[]>([]);
  const [filteredHistory, setFilteredHistory] = useState<TextHistory[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortType>('date');
  const [filterBy, setFilterBy] = useState<FilterType>('all');
  const [refreshing, setRefreshing] = useState(false);
  const [selectedItem, setSelectedItem] = useState<TextHistory | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);

  // 履歴の読み込み
  const loadHistory = async () => {
    try {
      const loadedHistory = await StorageService.getHistory();
      setHistory(loadedHistory);
      applyFiltersAndSort(loadedHistory, searchQuery, sortBy, filterBy);
    } catch (error) {
      console.error('Failed to load history:', error);
      Alert.alert('エラー', '履歴の読み込みに失敗しました');
    }
  };

  // 画面フォーカス時に履歴を再読み込み
  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [])
  );

  // フィルターとソートの適用
  const applyFiltersAndSort = (
    data: TextHistory[],
    query: string,
    sort: SortType,
    filter: FilterType
  ) => {
    let filtered = [...data];

    // フィルター適用
    if (filter === 'favorite') {
      filtered = filtered.filter(item => item.isFavorite);
    }

    // 検索クエリ適用
    if (query.trim()) {
      const lowerQuery = query.toLowerCase();
      filtered = filtered.filter(
        item =>
          item.originalText.toLowerCase().includes(lowerQuery) ||
          item.modifiedText.toLowerCase().includes(lowerQuery)
      );
    }

    // ソート適用
    filtered.sort((a, b) => {
      switch (sort) {
        case 'date':
          return b.timestamp - a.timestamp;
        case 'score':
          return a.modifiedScore - b.modifiedScore;
        case 'favorite':
          if (a.isFavorite === b.isFavorite) {
            return b.timestamp - a.timestamp;
          }
          return a.isFavorite ? -1 : 1;
        default:
          return 0;
      }
    });

    setFilteredHistory(filtered);
  };

  // 検索クエリ変更時
  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    applyFiltersAndSort(history, query, sortBy, filterBy);
  };

  // ソート変更時
  const handleSortChange = (value: string) => {
    const newSort = value as SortType;
    setSortBy(newSort);
    applyFiltersAndSort(history, searchQuery, newSort, filterBy);
  };

  // フィルター変更時
  const handleFilterChange = (value: string) => {
    const newFilter = value as FilterType;
    setFilterBy(newFilter);
    applyFiltersAndSort(history, searchQuery, sortBy, newFilter);
  };

  // お気に入りトグル
  const handleToggleFavorite = async (id: string) => {
    try {
      await StorageService.toggleFavorite(id);
      await loadHistory();
    } catch (error) {
      Alert.alert('エラー', 'お気に入りの更新に失敗しました');
    }
  };

  // コピー
  const handleCopy = async (item: TextHistory) => {
    await Clipboard.setStringAsync(item.modifiedText);
    Alert.alert('コピー完了', '修正後の文章をコピーしました');
  };

  // 削除
  const handleDelete = (item: TextHistory) => {
    Alert.alert('削除確認', 'この履歴を削除しますか？', [
      { text: 'キャンセル', style: 'cancel' },
      {
        text: '削除',
        style: 'destructive',
        onPress: async () => {
          try {
            await StorageService.deleteHistoryItem(item.id);
            await loadHistory();
          } catch (error) {
            Alert.alert('エラー', '削除に失敗しました');
          }
        },
      },
    ]);
  };

  // 詳細表示
  const handleShowDetail = (item: TextHistory) => {
    setSelectedItem(item);
    setShowDetailDialog(true);
  };

  // リフレッシュ
  const handleRefresh = async () => {
    setRefreshing(true);
    await loadHistory();
    setRefreshing(false);
  };

  // すべてクリア
  const handleClearAll = () => {
    Alert.alert(
      'すべてクリア',
      'すべての履歴を削除しますか？この操作は取り消せません。',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '削除',
          style: 'destructive',
          onPress: async () => {
            try {
              await StorageService.saveHistory([]);
              await loadHistory();
            } catch (error) {
              Alert.alert('エラー', '削除に失敗しました');
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* 検索バー */}
      <Searchbar
        placeholder="履歴を検索"
        onChangeText={handleSearchChange}
        value={searchQuery}
        style={styles.searchbar}
      />

      {/* フィルターとソート */}
      <View style={styles.controls}>
        <SegmentedButtons
          value={filterBy}
          onValueChange={handleFilterChange}
          buttons={[
            { value: 'all', label: 'すべて' },
            { value: 'favorite', label: 'お気に入り', icon: 'star' },
          ]}
          style={styles.segmentedButtons}
        />

        <SegmentedButtons
          value={sortBy}
          onValueChange={handleSortChange}
          buttons={[
            { value: 'date', label: '日付', icon: 'clock' },
            { value: 'score', label: 'スコア', icon: 'chart-line' },
            { value: 'favorite', label: '★', icon: 'star' },
          ]}
          style={styles.segmentedButtons}
        />
      </View>

      {/* 履歴リスト */}
      {filteredHistory.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text variant="bodyLarge" style={styles.emptyText}>
            {searchQuery
              ? '検索結果がありません'
              : filterBy === 'favorite'
              ? 'お気に入りがありません'
              : '履歴がありません'}
          </Text>
          <Text variant="bodySmall" style={styles.emptySubtext}>
            {!searchQuery &&
              filterBy === 'all' &&
              'テキストを変換すると履歴が保存されます'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredHistory}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <HistoryItem
              item={item}
              onPress={() => handleShowDetail(item)}
              onToggleFavorite={() => handleToggleFavorite(item.id)}
              onCopy={() => handleCopy(item)}
              onDelete={() => handleDelete(item)}
            />
          )}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
        />
      )}

      {/* クリアボタン（FAB） */}
      {history.length > 0 && (
        <FAB
          icon="delete-sweep"
          label="すべてクリア"
          style={styles.fab}
          onPress={handleClearAll}
          color={COLORS.error}
        />
      )}

      {/* 詳細ダイアログ */}
      <Portal>
        <Dialog
          visible={showDetailDialog}
          onDismiss={() => setShowDetailDialog(false)}
          style={styles.dialog}
        >
          <Dialog.Title>履歴の詳細</Dialog.Title>
          <Dialog.ScrollArea>
            <View style={styles.dialogContent}>
              {selectedItem && (
                <>
                  <Text variant="labelMedium" style={styles.dialogLabel}>
                    日時
                  </Text>
                  <Text variant="bodyMedium" style={styles.dialogValue}>
                    {TextUtils.formatDate(selectedItem.timestamp)}
                  </Text>

                  <Text variant="labelMedium" style={styles.dialogLabel}>
                    修正レベル
                  </Text>
                  <Text variant="bodyMedium" style={styles.dialogValue}>
                    レベル{selectedItem.level}
                    {selectedItem.addVariation && ' (ばらつきあり)'}
                  </Text>

                  <Text variant="labelMedium" style={styles.dialogLabel}>
                    元の文章
                  </Text>
                  <Text variant="bodySmall" style={styles.dialogText}>
                    {selectedItem.originalText}
                  </Text>

                  <Text variant="labelMedium" style={styles.dialogLabel}>
                    修正後の文章
                  </Text>
                  <Text variant="bodySmall" style={styles.dialogText}>
                    {selectedItem.modifiedText}
                  </Text>

                  <View style={styles.dialogScores}>
                    <View style={styles.dialogScoreItem}>
                      <Text variant="labelSmall">修正前</Text>
                      <Text
                        variant="titleLarge"
                        style={{
                          color: TextUtils.getScoreColor(
                            selectedItem.originalScore
                          ),
                        }}
                      >
                        {selectedItem.originalScore}%
                      </Text>
                    </View>
                    <View style={styles.dialogScoreItem}>
                      <Text variant="labelSmall">修正後</Text>
                      <Text
                        variant="titleLarge"
                        style={{
                          color: TextUtils.getScoreColor(
                            selectedItem.modifiedScore
                          ),
                        }}
                      >
                        {selectedItem.modifiedScore}%
                      </Text>
                    </View>
                  </View>
                </>
              )}
            </View>
          </Dialog.ScrollArea>
          <Dialog.Actions>
            <Button onPress={() => handleCopy(selectedItem!)}>コピー</Button>
            <Button onPress={() => setShowDetailDialog(false)}>閉じる</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  searchbar: {
    margin: 16,
    elevation: 0,
  },
  controls: {
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 16,
  },
  segmentedButtons: {
    backgroundColor: COLORS.surface,
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    color: COLORS.placeholder,
    marginBottom: 8,
  },
  emptySubtext: {
    color: COLORS.placeholder,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    backgroundColor: COLORS.error + '20',
  },
  dialog: {
    maxHeight: '80%',
  },
  dialogContent: {
    padding: 16,
  },
  dialogLabel: {
    marginTop: 16,
    marginBottom: 4,
    color: COLORS.placeholder,
  },
  dialogValue: {
    marginBottom: 8,
  },
  dialogText: {
    backgroundColor: COLORS.background,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    lineHeight: 20,
  },
  dialogScores: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
    padding: 16,
    backgroundColor: COLORS.background,
    borderRadius: 8,
  },
  dialogScoreItem: {
    alignItems: 'center',
  },
});
