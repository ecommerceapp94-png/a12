import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeProvider';
import { useHaptic, HapticKind } from '../hooks/useHaptic';
import { SPRING_SNAPPY } from '../utils/animations';

export type NeuButtonVariant = 'primary' | 'secondary' | 'ghost' | 'glass' | 'danger' | 'success';

interface NeuButtonProps {
  label?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  variant?: NeuButtonVariant;
  disabled?: boolean;
  fullWidth?: boolean;
  haptic?: HapticKind;
  style?: StyleProp<ViewStyle>;
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export const NeuButton: React.FC<NeuButtonProps> = ({
  label,
  icon,
  onPress,
  variant = 'primary',
  disabled,
  fullWidth,
  haptic = 'light',
  style,
  size = 'md',
  loading,
}) => {
  const { palette, spacing, radius, typography } = useTheme();
  const impulse = useHaptic();
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const onPressIn = () => {
    scale.value = withSpring(0.96, SPRING_SNAPPY);
    opacity.value = withTiming(0.9, { duration: 80 });
  };
  const onPressOut = () => {
    scale.value = withSpring(1, SPRING_SNAPPY);
    opacity.value = withTiming(1, { duration: 120 });
  };

  const handlePress = () => {
    if (disabled || loading) return;
    impulse(haptic);
    onPress?.();
  };

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const paddingV = size === 'sm' ? spacing.sm : size === 'lg' ? spacing.lg : spacing.md;
  const paddingH = size === 'sm' ? spacing.md : size === 'lg' ? spacing.xxl : spacing.xl;

  const content = (
    <View style={[styles.content, { paddingVertical: paddingV, paddingHorizontal: paddingH }]}>
      {icon ? (
        <Ionicons
          name={icon}
          size={size === 'sm' ? 16 : size === 'lg' ? 22 : 18}
          color={variant === 'ghost' ? palette.primary : '#fff'}
          style={label ? { marginRight: 8 } : undefined}
        />
      ) : null}
      {label ? (
        <Text
          style={[
            typography.button,
            {
              color:
                variant === 'ghost'
                  ? palette.primary
                  : variant === 'glass'
                  ? palette.text
                  : '#fff',
            },
          ]}
        >
          {label}
        </Text>
      ) : null}
    </View>
  );

  const gradient: [string, string] =
    variant === 'primary'
      ? palette.gradientLove
      : variant === 'secondary'
      ? palette.gradientC
      : variant === 'danger'
      ? [palette.danger, '#ff8787']
      : variant === 'success'
      ? [palette.success, '#14e8a0']
      : ['transparent', 'transparent'];

  return (
    <Animated.View
      style={[
        animStyle,
        fullWidth ? { alignSelf: 'stretch' } : undefined,
        { opacity: disabled ? 0.5 : 1 },
        style,
      ]}
    >
      <Pressable
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onPress={handlePress}
        disabled={disabled || loading}
        style={{
          borderRadius: radius.pill,
          overflow: 'hidden',
          borderWidth: variant === 'ghost' ? 1.5 : variant === 'glass' ? 1 : 0,
          borderColor: variant === 'ghost' ? palette.primary : palette.glassBorder,
          backgroundColor: variant === 'glass' ? palette.glass : undefined,
        }}
      >
        {variant === 'primary' || variant === 'secondary' || variant === 'danger' || variant === 'success' ? (
          <LinearGradient
            colors={gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        ) : null}
        {content}
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
