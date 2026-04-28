import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeProvider';

interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  description?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon = 'sparkles-outline', title, description }) => {
  const { palette, spacing, typography } = useTheme();
  return (
    <View style={[styles.wrap, { padding: spacing.xxl }]}>
      <View
        style={[
          styles.circle,
          { backgroundColor: palette.surfaceAlt, borderColor: palette.glassBorder },
        ]}
      >
        <Ionicons name={icon} size={32} color={palette.primary} />
      </View>
      <Text style={[typography.h3, { color: palette.text, marginTop: spacing.lg, textAlign: 'center' }]}>
        {title}
      </Text>
      {description ? (
        <Text
          style={[
            typography.body,
            { color: palette.textMuted, marginTop: spacing.sm, textAlign: 'center', maxWidth: 280 },
          ]}
        >
          {description}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});
