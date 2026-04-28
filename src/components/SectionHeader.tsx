import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AnimatedPressable } from './AnimatedPressable';
import { useTheme } from '../theme/ThemeProvider';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ title, subtitle, actionLabel, onAction, icon }) => {
  const { palette, spacing, typography } = useTheme();
  return (
    <View style={[styles.wrap, { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm }]}>
      <View style={styles.left}>
        {icon ? <Ionicons name={icon} size={18} color={palette.primary} style={{ marginRight: 8 }} /> : null}
        <View>
          <Text style={[typography.h3, { color: palette.text }]}>{title}</Text>
          {subtitle ? (
            <Text style={[typography.caption, { color: palette.textMuted, marginTop: 2 }]}>{subtitle}</Text>
          ) : null}
        </View>
      </View>
      {actionLabel ? (
        <AnimatedPressable onPress={onAction} haptic="selection">
          <Text style={[typography.caption, { color: palette.primary, fontWeight: '700' }]}>{actionLabel}</Text>
        </AnimatedPressable>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
});
