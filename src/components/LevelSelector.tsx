// src/components/LevelSelector.tsx

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Chip } from 'react-native-paper';
import { MODIFICATION_LEVELS, COLORS } from '../constants';

interface LevelSelectorProps {
  selectedLevel: 1 | 2 | 3;
  onLevelChange: (level: 1 | 2 | 3) => void;
}

export const LevelSelector: React.FC<LevelSelectorProps> = ({
  selectedLevel,
  onLevelChange,
}) => {
  return (
    <View style={styles.container}>
      <Text variant="labelLarge" style={styles.label}>
        修正レベル
      </Text>
      <View style={styles.chipContainer}>
        {MODIFICATION_LEVELS.map(({ level, label, description, icon }) => (
          <Chip
            key={level}
            mode={selectedLevel === level ? 'flat' : 'outlined'}
            selected={selectedLevel === level}
            onPress={() => onLevelChange(level)}
            style={[
              styles.chip,
              selectedLevel === level && styles.chipSelected,
            ]}
            textStyle={styles.chipText}
            icon={() => <Text>{icon}</Text>}
          >
            {label}
          </Chip>
        ))}
      </View>
      <Text variant="bodySmall" style={styles.description}>
        {MODIFICATION_LEVELS.find(l => l.level === selectedLevel)?.description}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },
  label: {
    marginBottom: 8,
    fontWeight: '600',
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    marginRight: 8,
  },
  chipSelected: {
    backgroundColor: COLORS.primary,
  },
  chipText: {
    fontSize: 14,
  },
  description: {
    marginTop: 8,
    color: COLORS.placeholder,
  },
});
