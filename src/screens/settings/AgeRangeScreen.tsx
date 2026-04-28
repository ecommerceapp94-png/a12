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
import { Chip } from '../../components/Chip';
import { SectionHeader } from '../../components/SectionHeader';
import type { SettingsStackParamList } from '../../navigation/types';

type Nav = NativeStackNavigationProp<SettingsStackParamList, 'AgeRange'>;
const { width: W } = Dimensions.get('window');
const MIN = 18;
const MAX = 80;
const SLIDER_WIDTH = W - 80;

export const AgeRangeScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const { palette, spacing, radius, typography } = useTheme();
  const haptic = useHaptic();
  const { settings, updateFilters } = useUserData();

  const current = settings.filters;
  const minX = useSharedValue(((current.ageMin - MIN) / (MAX - MIN)) * SLIDER_WIDTH);
  const maxX = useSharedValue(((current.ageMax - MIN) / (MAX - MIN)) * SLIDER_WIDTH);

  useEffect(() => {
    minX.value = ((current.ageMin - MIN) / (MAX - MIN)) * SLIDER_WIDTH;
    maxX.value = ((current.ageMax - MIN) / (MAX - MIN)) * SLIDER_WIDTH;
  }, [current.ageMin, current.ageMax, minX, maxX]);

  const commit = (lowerRatio: number, upperRatio: number) => {
    const lower = Math.round(MIN + lowerRatio * (MAX - MIN));
    const upper = Math.round(MIN + upperRatio * (MAX - MIN));
    updateFilters({ ageMin: lower, ageMax: upper });
  };

  const minGesture = Gesture.Pan()
    .onChange((e) => {
      minX.value = Math.max(0, Math.min(maxX.value - 24, minX.value + e.changeX));
    })
    .onEnd(() => {
      runOnJS(haptic)('selection');
      runOnJS(commit)(minX.value / SLIDER_WIDTH, maxX.value / SLIDER_WIDTH);
    });

  const maxGesture = Gesture.Pan()
    .onChange((e) => {
      maxX.value = Math.max(minX.value + 24, Math.min(SLIDER_WIDTH, maxX.value + e.changeX));
    })
    .onEnd(() => {
      runOnJS(haptic)('selection');
      runOnJS(commit)(minX.value / SLIDER_WIDTH, maxX.value / SLIDER_WIDTH);
    });

  const fillStyle = useAnimatedStyle(() => ({
    left: minX.value,
    width: maxX.value - minX.value,
  }));
  const minThumbStyle = useAnimatedStyle(() => ({ transform: [{ translateX: minX.value - 16 }] }));
  const maxThumbStyle = useAnimatedStyle(() => ({ transform: [{ translateX: maxX.value - 16 }] }));

  const presets: Array<[number, number, string]> = [
    [18, 25, 'Gen Z'],
    [22, 30, 'Young pros'],
    [25, 35, 'Settled'],
    [30, 45, 'Experienced'],
    [40, 55, 'Midlife'],
    [50, 80, 'Senior'],
  ];

  const applyPreset = (lo: number, hi: number) => {
    haptic('selection');
    updateFilters({ ageMin: lo, ageMax: hi });
    minX.value = withSpring(((lo - MIN) / (MAX - MIN)) * SLIDER_WIDTH);
    maxX.value = withSpring(((hi - MIN) / (MAX - MIN)) * SLIDER_WIDTH);
  };

  return (
    <View style={{ flex: 1, backgroundColor: palette.background }}>
      <ScreenHeader title="Age" subtitle="Who you’re into" onBack={() => nav.goBack()} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 200 }}>
        <LinearGradient colors={palette.gradientB} style={[styles.banner, { borderRadius: radius.xl }]}>
          <View style={{ alignItems: 'center' }}>
            <Text style={[typography.overline, { color: '#ffffffcc' }]}>age range</Text>
            <Text style={[typography.displayMedium, { color: '#fff', marginTop: 4 }]}>
              {current.ageMin} – {current.ageMax}
            </Text>
            <Text style={[typography.caption, { color: '#ffffffcc' }]}>{current.ageMax - current.ageMin} years span</Text>
          </View>
        </LinearGradient>

        <GlassCard style={{ marginTop: spacing.lg }}>
          <View style={{ alignSelf: 'center' }}>
            <View style={[styles.track, { backgroundColor: palette.surfaceAlt, width: SLIDER_WIDTH }]}>
              <Animated.View style={[StyleSheet.absoluteFill, fillStyle, { overflow: 'hidden' }]}>
                <LinearGradient colors={palette.gradientLove} style={StyleSheet.absoluteFill} />
              </Animated.View>
              <GestureDetector gesture={minGesture}>
                <Animated.View style={[styles.thumb, { backgroundColor: '#fff', borderColor: palette.primary }, minThumbStyle]} />
              </GestureDetector>
              <GestureDetector gesture={maxGesture}>
                <Animated.View style={[styles.thumb, { backgroundColor: '#fff', borderColor: palette.primary }, maxThumbStyle]} />
              </GestureDetector>
            </View>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
            <Text style={[typography.caption, { color: palette.textMuted }]}>{MIN}</Text>
            <Text style={[typography.caption, { color: palette.textMuted }]}>{MAX}+</Text>
          </View>
        </GlassCard>

        <SectionHeader title="Preset brackets" icon="albums" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, paddingHorizontal: spacing.lg }}>
          {presets.map(([lo, hi, label]) => (
            <Chip
              key={`${lo}_${hi}`}
              label={`${label} ${lo}-${hi}`}
              selected={current.ageMin === lo && current.ageMax === hi}
              onPress={() => applyPreset(lo, hi)}
            />
          ))}
        </View>

        <SectionHeader title="Quick actions" icon="options" />
        <GlassCard>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <NeuButton size="sm" icon="remove" label="Narrow by 2" variant="ghost" onPress={() => {
              applyPreset(current.ageMin + 1, Math.max(current.ageMin + 2, current.ageMax - 1));
            }} />
            <NeuButton size="sm" icon="add" label="Widen by 2" variant="ghost" onPress={() => {
              applyPreset(Math.max(MIN, current.ageMin - 1), Math.min(MAX, current.ageMax + 1));
            }} />
          </View>
          <View style={{ height: 8 }} />
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="bulb" size={16} color={palette.primary} />
            <Text style={[typography.caption, { color: palette.textMuted, marginLeft: 8 }]}>
              Wider ranges lead to more matches — go easy on the filters.
            </Text>
          </View>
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
