// src/components/TextInputArea.tsx

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { TextInput, Text, IconButton } from 'react-native-paper';
import { COLORS, MAX_TEXT_LENGTH } from '../constants';

interface TextInputAreaProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  label: string;
  editable?: boolean;
  onClear?: () => void;
  showCharCount?: boolean;
}

export const TextInputArea: React.FC<TextInputAreaProps> = ({
  value,
  onChangeText,
  placeholder,
  label,
  editable = true,
  onClear,
  showCharCount = true,
}) => {
  const charCount = value.length;
  const isOverLimit = charCount > MAX_TEXT_LENGTH;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text variant="labelLarge" style={styles.label}>
          {label}
        </Text>
        {onClear && value.length > 0 && (
          <IconButton
            icon="close-circle"
            size={20}
            onPress={onClear}
            iconColor={COLORS.placeholder}
          />
        )}
      </View>

      <TextInput
        mode="outlined"
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        multiline
        numberOfLines={8}
        editable={editable}
        style={styles.input}
        outlineColor={isOverLimit ? COLORS.error : COLORS.placeholder}
        activeOutlineColor={isOverLimit ? COLORS.error : COLORS.primary}
        error={isOverLimit}
      />

      {showCharCount && (
        <View style={styles.footer}>
          <Text
            variant="bodySmall"
            style={[
              styles.charCount,
              isOverLimit && styles.charCountError,
            ]}
          >
            {charCount.toLocaleString()} / {MAX_TEXT_LENGTH.toLocaleString()}文字
          </Text>
          {isOverLimit && (
            <Text variant="bodySmall" style={styles.errorText}>
              文字数が上限を超えています
            </Text>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontWeight: '600',
  },
  input: {
    minHeight: 150,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    paddingHorizontal: 4,
  },
  charCount: {
    color: COLORS.placeholder,
  },
  charCountError: {
    color: COLORS.error,
  },
  errorText: {
    color: COLORS.error,
  },
});
