import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { AnimatedPressable } from './AnimatedPressable';
import { useTheme } from '../theme/ThemeProvider';

interface ChipProps {
  label: string;
  emoji?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  selected?: boolean;
  onPress?: () => void;
  gradient?: [string, string];
  tone?: 'default' | 'primary' | 'secondary' | 'ghost';
}

export const Chip: React.FC<ChipProps> = ({
  label,
  emoji,
  icon,
  selected,
  onPress,
  gradient,
  tone = 'default',
}) => {
  const { palette, spacing, radius, typography } = useTheme();
  const bg =
    tone === 'primary'
      ? palette.primary
      : tone === 'secondary'
      ? palette.secondary
      : selected
      ? palette.primary
      : palette.surfaceAlt;
  const fg = selected || tone === 'primary' || tone === 'secondary' ? '#fff' : palette.text;
  const borderColor = selected ? 'transparent' : palette.glassBorder;

  return (
    <AnimatedPressable onPress={onPress} haptic="selection" scaleTo={0.92}>
      <View style={{ borderRadius: radius.pill, overflow: 'hidden', borderWidth: 1, borderColor }}>
        {gradient ? (
          <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        ) : (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: bg }]} />
        )}
        <View style={[styles.inner, { paddingHorizontal: spacing.md, paddingVertical: spacing.sm }]}>
          {emoji ? <Text style={{ marginRight: 6, fontSize: 14 }}>{emoji}</Text> : null}
          {icon ? <Ionicons name={icon} size={14} color={fg} style={{ marginRight: 6 }} /> : null}
          <Text style={[typography.caption, { color: fg, fontWeight: '600' }]}>{label}</Text>
        </View>
      </View>
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
