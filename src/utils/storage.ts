// src/utils/storage.ts

import AsyncStorage from '@react-native-async-storage/async-storage';
import { TextHistory, UserSettings } from '../types';

const STORAGE_KEYS = {
  HISTORY: '@textflow_history',
  SETTINGS: '@textflow_settings',
  DAILY_COUNT: '@textflow_daily_count',
  LAST_RESET_DATE: '@textflow_last_reset',
};

export const StorageService = {
  // 履歴の保存
  async saveHistory(history: TextHistory[]): Promise<void> {
    try {
      const jsonValue = JSON.stringify(history);
      await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, jsonValue);
    } catch (error) {
      console.error('Error saving history:', error);
      throw error;
    }
  },

  // 履歴の取得
  async getHistory(): Promise<TextHistory[]> {
    try {
      const jsonValue = await AsyncStorage.getItem(STORAGE_KEYS.HISTORY);
      return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (error) {
      console.error('Error loading history:', error);
      return [];
    }
  },

  // 履歴に追加
  async addHistoryItem(item: TextHistory): Promise<void> {
    try {
      const history = await this.getHistory();
      const newHistory = [item, ...history].slice(0, 50); // 最大50件
      await this.saveHistory(newHistory);
    } catch (error) {
      console.error('Error adding history item:', error);
      throw error;
    }
  },

  // 履歴アイテムの削除
  async deleteHistoryItem(id: string): Promise<void> {
    try {
      const history = await this.getHistory();
      const newHistory = history.filter(item => item.id !== id);
      await this.saveHistory(newHistory);
    } catch (error) {
      console.error('Error deleting history item:', error);
      throw error;
    }
  },

  // お気に入りトグル
  async toggleFavorite(id: string): Promise<void> {
    try {
      const history = await this.getHistory();
      const newHistory = history.map(item =>
        item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
      );
      await this.saveHistory(newHistory);
    } catch (error) {
      console.error('Error toggling favorite:', error);
      throw error;
    }
  },

  // 設定の保存
  async saveSettings(settings: UserSettings): Promise<void> {
    try {
      const jsonValue = JSON.stringify(settings);
      await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, jsonValue);
    } catch (error) {
      console.error('Error saving settings:', error);
      throw error;
    }
  },

  // 設定の取得
  async getSettings(): Promise<UserSettings> {
    try {
      const jsonValue = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
      return jsonValue != null
        ? JSON.parse(jsonValue)
        : {
            autoSave: true,
            historyRetentionDays: 30,
            dailyLimit: 5,
            isPremium: false,
          };
    } catch (error) {
      console.error('Error loading settings:', error);
      return {
        autoSave: true,
        historyRetentionDays: 30,
        dailyLimit: 5,
        isPremium: false,
      };
    }
  },

  // 日次カウントの取得
  async getDailyCount(): Promise<number> {
    try {
      const today = new Date().toDateString();
      const lastReset = await AsyncStorage.getItem(STORAGE_KEYS.LAST_RESET_DATE);

      if (lastReset !== today) {
        // 新しい日になったらリセット
        await AsyncStorage.setItem(STORAGE_KEYS.LAST_RESET_DATE, today);
        await AsyncStorage.setItem(STORAGE_KEYS.DAILY_COUNT, '0');
        return 0;
      }

      const count = await AsyncStorage.getItem(STORAGE_KEYS.DAILY_COUNT);
      return count ? parseInt(count, 10) : 0;
    } catch (error) {
      console.error('Error getting daily count:', error);
      return 0;
    }
  },

  // 日次カウントの増加
  async incrementDailyCount(): Promise<number> {
    try {
      const currentCount = await this.getDailyCount();
      const newCount = currentCount + 1;
      await AsyncStorage.setItem(STORAGE_KEYS.DAILY_COUNT, newCount.toString());
      return newCount;
    } catch (error) {
      console.error('Error incrementing daily count:', error);
      throw error;
    }
  },

  // すべてのデータをクリア
  async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.HISTORY,
        STORAGE_KEYS.SETTINGS,
        STORAGE_KEYS.DAILY_COUNT,
        STORAGE_KEYS.LAST_RESET_DATE,
      ]);
    } catch (error) {
      console.error('Error clearing data:', error);
      throw error;
    }
  },
};
