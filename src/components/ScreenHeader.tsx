import React from 'react';
import { StyleSheet, Text, View, Pressable, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeProvider';
import { useHaptic } from '../hooks/useHaptic';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightPress?: () => void;
  gradient?: [string, string];
  transparent?: boolean;
}

export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  subtitle,
  onBack,
  rightIcon,
  onRightPress,
  gradient,
  transparent,
}) => {
  const { palette, spacing, typography, resolved } = useTheme();
  const haptic = useHaptic();
  const insets = useSafeAreaInsets();

  const content = (
    <View style={[styles.inner, { paddingTop: insets.top + spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.md }]}>
      <View style={styles.row}>
        {onBack ? (
          <Pressable
            onPress={() => {
              haptic('light');
              onBack();
            }}
            hitSlop={10}
            style={[styles.iconBtn, { backgroundColor: palette.glass, borderColor: palette.glassBorder }]}
          >
            <Ionicons name="chevron-back" size={22} color={gradient ? '#fff' : palette.text} />
          </Pressable>
        ) : (
          <View style={styles.iconSpacer} />
        )}

        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text
            numberOfLines={1}
            style={[typography.h3, { color: gradient ? '#fff' : palette.text }]}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              numberOfLines={1}
              style={[typography.caption, { color: gradient ? '#ffffffcc' : palette.textMuted }]}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>

        {rightIcon ? (
          <Pressable
            onPress={() => {
              haptic('selection');
              onRightPress?.();
            }}
            hitSlop={10}
            style={[styles.iconBtn, { backgroundColor: palette.glass, borderColor: palette.glassBorder }]}
          >
            <Ionicons name={rightIcon} size={22} color={gradient ? '#fff' : palette.text} />
          </Pressable>
        ) : (
          <View style={styles.iconSpacer} />
        )}
      </View>
    </View>
  );

  if (gradient) {
    return (
      <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.wrap}>
        {content}
      </LinearGradient>
    );
  }

  if (transparent) {
    return <View style={styles.wrap}>{content}</View>;
  }

  return (
    <BlurView
      intensity={Platform.OS === 'android' ? 40 : 55}
      tint={resolved}
      style={[styles.wrap, { borderBottomColor: palette.glassBorder, borderBottomWidth: StyleSheet.hairlineWidth }]}
    >
      {content}
    </BlurView>
  );
};

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
  },
  inner: {},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  iconSpacer: {
    width: 38,
    height: 38,
  },
});
