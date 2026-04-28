import React, { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeProvider';
import { useAIAssistant } from '../context/AIAssistantContext';
import { useHaptic } from '../hooks/useHaptic';

interface FloatingAIButtonProps {
  bottom?: number;
  right?: number;
}

export const FloatingAIButton: React.FC<FloatingAIButtonProps> = ({ bottom = 96, right = 20 }) => {
  const { palette } = useTheme();
  const { open } = useAIAssistant();
  const haptic = useHaptic();
  const pulse = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(withTiming(1, { duration: 1100, easing: Easing.out(Easing.ease) }), withTiming(0, { duration: 0 })),
      -1,
      false,
    );
  }, [pulse]);

  const haloStyle = useAnimatedStyle(() => ({
    opacity: 0.55 * (1 - pulse.value),
    transform: [{ scale: 1 + pulse.value * 0.9 }],
  }));

  const btnStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <View pointerEvents="box-none" style={[styles.host, { bottom, right }]}>
      <Animated.View style={[StyleSheet.absoluteFill, haloStyle, { borderRadius: 32 }]}>
        <LinearGradient colors={palette.gradientLove} style={{ flex: 1, borderRadius: 32 }} />
      </Animated.View>
      <Animated.View style={btnStyle}>
        <Pressable
          onPressIn={() => (scale.value = withSpring(0.9, { damping: 14 }))}
          onPressOut={() => (scale.value = withSpring(1, { damping: 14 }))}
          onPress={() => {
            haptic('medium');
            open();
          }}
          style={styles.btn}
        >
          <LinearGradient
            colors={palette.gradientPremium}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <Ionicons name="sparkles" size={24} color="#fff" />
        </Pressable>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#ff5a7e',
    shadowOpacity: 0.5,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
});
