import React from 'react';
import { Pressable, StyleProp, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useHaptic, HapticKind } from '../hooks/useHaptic';
import { SPRING_SNAPPY } from '../utils/animations';

interface AnimatedPressableProps {
  onPress?: () => void;
  onLongPress?: () => void;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  haptic?: HapticKind | null;
  scaleTo?: number;
  disabled?: boolean;
}

export const AnimatedPressable: React.FC<AnimatedPressableProps> = ({
  onPress,
  onLongPress,
  style,
  children,
  haptic = 'light',
  scaleTo = 0.96,
  disabled,
}) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const impulse = useHaptic();

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[animStyle, style]}>
      <Pressable
        disabled={disabled}
        onPress={() => {
          if (haptic) impulse(haptic);
          onPress?.();
        }}
        onLongPress={onLongPress}
        onPressIn={() => {
          scale.value = withSpring(scaleTo, SPRING_SNAPPY);
          opacity.value = withTiming(0.92, { duration: 100 });
        }}
        onPressOut={() => {
          scale.value = withSpring(1, SPRING_SNAPPY);
          opacity.value = withTiming(1, { duration: 150 });
        }}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
};
