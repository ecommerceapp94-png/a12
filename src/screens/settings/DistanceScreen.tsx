import React, { useEffect } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../../theme/ThemeProvider';
import { useHaptic } from '../../hooks/useHaptic';
import { useUserData } from '../../context/UserDataContext';
import { ScreenHeader } from '../../components/ScreenHeader';
import { GlassCard } from '../../components/GlassCard';
import { NeuButton } from '../../components/NeuButton';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { Chip } from '../../components/Chip';
import { SectionHeader } from '../../components/SectionHeader';
import { formatDistance } from '../../utils/formatters';
import type { SettingsStackParamList } from '../../navigation/types';

type Nav = NativeStackNavigationProp<SettingsStackParamList, 'Distance'>;
const { width: W } = Dimensions.get('window');
const MIN = 1;
const MAX = 100;

const SLIDER_WIDTH = W - 80;

export const DistanceScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const { palette, spacing, radius, typography } = useTheme();
  const haptic = useHaptic();
  const { settings, updateFilters } = useUserData();

  const current = settings.filters.distanceMiles;
  const initial = (current - MIN) / (MAX - MIN);
  const x = useSharedValue(initial * SLIDER_WIDTH);

  useEffect(() => {
    x.value = initial * SLIDER_WIDTH;
  }, [initial, x]);

  const setValue = (v: number) => {
    updateFilters({ distanceMiles: Math.max(MIN, Math.min(MAX, Math.round(v))) });
  };

  const gesture = Gesture.Pan()
    .onChange((e) => {
      x.value = Math.max(0, Math.min(SLIDER_WIDTH, x.value + e.changeX));
    })
    .onEnd(() => {
      const ratio = x.value / SLIDER_WIDTH;
      const value = MIN + ratio * (MAX - MIN);
      runOnJS(haptic)('selection');
      runOnJS(setValue)(value);
    });

  const trackFillStyle = useAnimatedStyle(() => ({ width: x.value }));
  const thumbStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.value - 16 }] }));

  const presets = [1, 5, 10, 25, 50, 75, 100];

  return (
    <View style={{ flex: 1, backgroundColor: palette.background }}>
      <ScreenHeader title="Distance" subtitle="How far you want to look" onBack={() => nav.goBack()} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 200 }}>
        <LinearGradient colors={palette.gradientC} style={[styles.banner, { borderRadius: radius.xl }]}>
          <View style={{ alignItems: 'center' }}>
            <Text style={[typography.overline, { color: '#ffffffcc' }]}>max search radius</Text>
            <Text style={[typography.displayMedium, { color: '#fff', marginTop: 4 }]}>{current}</Text>
            <Text style={[typography.caption, { color: '#ffffffcc' }]}>{formatDistance(current).split(' ')[1]} away</Text>
          </View>
        </LinearGradient>

        <GlassCard style={{ marginTop: spacing.lg }}>
          <View style={{ alignSelf: 'center' }}>
            <GestureDetector gesture={gesture}>
              <View style={[styles.track, { backgroundColor: palette.surfaceAlt, width: SLIDER_WIDTH }]}>
                <Animated.View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }, trackFillStyle]}>
                  <LinearGradient colors={palette.gradientLove} style={StyleSheet.absoluteFill} />
                </Animated.View>
                <Animated.View style={[styles.thumb, { backgroundColor: '#fff', borderColor: palette.primary }, thumbStyle]} />
              </View>
            </GestureDetector>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
            <Text style={[typography.caption, { color: palette.textMuted }]}>1 mi</Text>
            <Text style={[typography.caption, { color: palette.textMuted }]}>100 mi</Text>
          </View>
        </GlassCard>

        <SectionHeader title="Quick presets" icon="flash" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, paddingHorizontal: spacing.lg }}>
          {presets.map((val) => (
            <Chip
              key={val}
              label={`${val} mi`}
              selected={current === val}
              onPress={() => {
                haptic('selection');
                updateFilters({ distanceMiles: val });
                x.value = withSpring(((val - MIN) / (MAX - MIN)) * SLIDER_WIDTH);
              }}
            />
          ))}
        </View>

        <SectionHeader title="Travel mode" icon="airplane" />
        <GlassCard>
          <AnimatedPressable haptic="selection">
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="airplane" size={22} color={palette.primary} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[typography.body, { color: palette.text }]}>Swipe anywhere in the world</Text>
                <Text style={[typography.caption, { color: palette.textMuted, marginTop: 2 }]}>
                  Premium feature — included with Platinum
                </Text>
              </View>
              <NeuButton size="sm" label="Enable" variant="ghost" onPress={() => nav.navigate('Premium')} />
            </View>
          </AnimatedPressable>
        </GlassCard>

        <NeuButton
          icon="checkmark"
          label="Save"
          variant="primary"
          fullWidth
          style={{ marginTop: spacing.lg }}
          onPress={() => {
            haptic('success');
            nav.goBack();
          }}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    padding: 28,
    alignItems: 'center',
  },
  track: {
    height: 8,
    borderRadius: 4,
    justifyContent: 'center',
  },
  thumb: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 3,
    position: 'absolute',
    top: -12,
  },
});
