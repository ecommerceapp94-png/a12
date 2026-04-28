import React, { useEffect, useMemo, useState } from 'react';
import {
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../../theme/ThemeProvider';
import { useHaptic } from '../../hooks/useHaptic';
import { useToast } from '../../context/ToastContext';
import { useUserData } from '../../context/UserDataContext';
import { ScreenHeader } from '../../components/ScreenHeader';
import { GlassCard } from '../../components/GlassCard';
import { NeuButton } from '../../components/NeuButton';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { Chip } from '../../components/Chip';
import type { ProfileStackParamList } from '../../navigation/types';

type Nav = NativeStackNavigationProp<ProfileStackParamList, 'AddPhoto'>;
const { width: W } = Dimensions.get('window');

const FILTERS = [
  { id: 'none', label: 'Original', chroma: 0 },
  { id: 'warm', label: 'Warm', chroma: 0.2 },
  { id: 'cool', label: 'Cool', chroma: -0.2 },
  { id: 'noir', label: 'Noir', chroma: -1 },
  { id: 'dream', label: 'Dream', chroma: 0.35 },
  { id: 'analog', label: 'Analog', chroma: 0.1 },
  { id: 'studio', label: 'Studio', chroma: 0.5 },
];

const MOCK_SOURCES = Array.from({ length: 24 }).map((_, i) => ({
  id: `src_${i}`,
  uri: `https://picsum.photos/seed/gallerycam_${i + 2}/900/1200`,
}));

export const AddPhotoScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const { palette, spacing, radius, typography } = useTheme();
  const haptic = useHaptic();
  const toast = useToast();
  const { selfPhotos, setSelfPhotos } = useUserData();
  const [selected, setSelected] = useState<string | null>(MOCK_SOURCES[0]?.uri ?? null);
  const [filter, setFilter] = useState(FILTERS[0]!.id);
  const [brightness, setBrightness] = useState(0.5);
  const [saturation, setSaturation] = useState(0.5);
  const [step, setStep] = useState<'pick' | 'crop' | 'filter' | 'order'>('pick');
  const scale = useSharedValue(1);

  useEffect(() => {
    if (step === 'crop') {
      scale.value = withSpring(1.08, { damping: 12 });
    } else {
      scale.value = withTiming(1, { duration: 220 });
    }
  }, [step, scale]);

  const cropStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const commit = () => {
    if (!selected) return;
    haptic('success');
    setSelfPhotos([...selfPhotos, selected]);
    toast.success('Photo added', 'Swipe audience can now see it');
    nav.goBack();
  };

  return (
    <View style={{ flex: 1, backgroundColor: palette.background }}>
      <ScreenHeader
        title={step === 'pick' ? 'Pick a photo' : step === 'crop' ? 'Crop & frame' : step === 'filter' ? 'Adjust vibes' : 'Order'}
        subtitle={`Step ${['pick', 'crop', 'filter', 'order'].indexOf(step) + 1} of 4`}
        onBack={() => nav.goBack()}
      />

      <View style={styles.stepRow}>
        {(['pick', 'crop', 'filter', 'order'] as const).map((s) => (
          <Pressable
            key={s}
            onPress={() => {
              haptic('selection');
              setStep(s);
            }}
            style={[
              styles.stepPill,
              {
                backgroundColor: step === s ? palette.primary : palette.surfaceAlt,
                borderColor: palette.glassBorder,
              },
            ]}
          >
            <Text
              style={[
                typography.caption,
                { color: step === s ? '#fff' : palette.text, fontWeight: '700' },
              ]}
            >
              {s}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 200 }}>
        {step === 'pick' ? (
          <View>
            <View style={styles.grid}>
              {MOCK_SOURCES.map((src) => {
                const active = selected === src.uri;
                return (
                  <AnimatedPressable
                    key={src.id}
                    haptic="selection"
                    onPress={() => {
                      setSelected(src.uri);
                      setStep('crop');
                    }}
                    style={{ width: '32%', aspectRatio: 0.75, margin: '0.6%' }}
                    scaleTo={0.94}
                  >
                    <View style={[styles.thumb, { borderColor: active ? palette.primary : palette.glassBorder }]}>
                      <Image source={{ uri: src.uri }} style={StyleSheet.absoluteFill} />
                      {active ? (
                        <View style={[styles.check, { backgroundColor: palette.primary }]}>
                          <Ionicons name="checkmark" size={14} color="#fff" />
                        </View>
                      ) : null}
                    </View>
                  </AnimatedPressable>
                );
              })}
            </View>
            <View style={{ flexDirection: 'row', marginTop: spacing.md, gap: spacing.sm }}>
              <NeuButton icon="camera" label="Take photo" onPress={() => toast.info('Camera mocked')} />
              <NeuButton icon="cloud-upload" label="Upload" variant="ghost" onPress={() => toast.info('Upload mocked')} />
            </View>
          </View>
        ) : step === 'crop' ? (
          <View>
            <Animated.View
              style={[
                { width: '100%', aspectRatio: 0.75, borderRadius: radius.xl, overflow: 'hidden', borderColor: palette.glassBorder, borderWidth: 1 },
                cropStyle,
              ]}
            >
              <Image source={{ uri: selected ?? '' }} style={StyleSheet.absoluteFill} />
              <View style={styles.cropGrid}>
                {Array.from({ length: 3 }).map((_, i) => (
                  <View key={`v_${i}`} style={[styles.gridLineV, { left: `${(i + 1) * 25}%` }]} />
                ))}
                {Array.from({ length: 3 }).map((_, i) => (
                  <View key={`h_${i}`} style={[styles.gridLineH, { top: `${(i + 1) * 25}%` }]} />
                ))}
              </View>
            </Animated.View>
            <GlassCard style={{ marginTop: spacing.md }}>
              <Text style={[typography.bodyStrong, { color: palette.text }]}>Ratio</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingTop: 8 }}>
                {['Square', '3:4', '4:5', '9:16', 'Free'].map((r) => (
                  <Chip key={r} label={r} onPress={() => haptic('selection')} />
                ))}
              </ScrollView>
            </GlassCard>
            <NeuButton
              icon="arrow-forward"
              label="Next: Adjust"
              fullWidth
              variant="primary"
              style={{ marginTop: spacing.md }}
              onPress={() => setStep('filter')}
            />
          </View>
        ) : step === 'filter' ? (
          <View>
            <View style={{ width: '100%', aspectRatio: 0.75, borderRadius: radius.xl, overflow: 'hidden' }}>
              <Image source={{ uri: selected ?? '' }} style={StyleSheet.absoluteFill} />
              <LinearGradient
                colors={[`rgba(255,255,255,${brightness - 0.5})`, 'transparent']}
                style={StyleSheet.absoluteFill}
              />
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: spacing.md }}>
              {FILTERS.map((f) => (
                <Pressable
                  key={f.id}
                  onPress={() => {
                    haptic('selection');
                    setFilter(f.id);
                  }}
                  style={[
                    styles.filterThumb,
                    {
                      borderColor: filter === f.id ? palette.primary : palette.glassBorder,
                    },
                  ]}
                >
                  <Image source={{ uri: selected ?? '' }} style={StyleSheet.absoluteFill} />
                  <LinearGradient
                    colors={[`rgba(${120 * f.chroma + 60},${40 * (1 - f.chroma) + 40},${-80 * f.chroma + 80},0.3)`, 'transparent']}
                    style={StyleSheet.absoluteFill}
                  />
                  <View style={styles.filterLabel}>
                    <Text style={[typography.caption, { color: '#fff', fontWeight: '700' }]}>{f.label}</Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>

            <GlassCard>
              <Slider label="Brightness" value={brightness} onChange={setBrightness} />
              <Slider label="Saturation" value={saturation} onChange={setSaturation} />
            </GlassCard>

            <NeuButton
              icon="arrow-forward"
              label="Next: Order"
              fullWidth
              variant="primary"
              style={{ marginTop: spacing.md }}
              onPress={() => setStep('order')}
            />
          </View>
        ) : (
          <View>
            <GlassCard>
              <Text style={[typography.h3, { color: palette.text }]}>Your photo order</Text>
              <Text style={[typography.caption, { color: palette.textMuted, marginTop: 4 }]}>
                Drag to reorder (long-press on profile screen).
              </Text>
            </GlassCard>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.md }}>
              {[...selfPhotos, selected].filter(Boolean).map((uri, idx) => (
                <View key={`${uri}_${idx}`} style={[styles.orderCard, { borderColor: palette.glassBorder, borderRadius: radius.md }]}>
                  <Image source={{ uri: uri as string }} style={StyleSheet.absoluteFill} />
                  <View style={styles.orderBadge}>
                    <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>{idx + 1}</Text>
                  </View>
                </View>
              ))}
            </View>

            <NeuButton icon="checkmark" label="Add to profile" variant="primary" fullWidth style={{ marginTop: spacing.lg }} onPress={commit} />
          </View>
        )}
      </ScrollView>
    </View>
  );
};

interface SliderProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
}
const Slider: React.FC<SliderProps> = ({ label, value, onChange }) => {
  const { palette, typography } = useTheme();
  const haptic = useHaptic();
  const width = W - 80;
  return (
    <View style={{ marginBottom: 14 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={[typography.caption, { color: palette.textMuted }]}>{label}</Text>
        <Text style={[typography.caption, { color: palette.text }]}>{Math.round(value * 100)}%</Text>
      </View>
      <Pressable
        onPress={(e) => {
          const x = e.nativeEvent.locationX;
          const v = Math.max(0, Math.min(1, x / width));
          onChange(v);
          haptic('selection');
        }}
        style={{ marginTop: 8 }}
      >
        <View style={{ height: 4, borderRadius: 2, backgroundColor: palette.surfaceAlt, width }}>
          <View style={{ height: 4, borderRadius: 2, backgroundColor: palette.primary, width: width * value }} />
          <View
            style={{
              position: 'absolute',
              left: width * value - 8,
              top: -6,
              width: 16,
              height: 16,
              borderRadius: 8,
              backgroundColor: '#fff',
              borderWidth: 2,
              borderColor: palette.primary,
            }}
          />
        </View>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  stepRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginTop: 6,
  },
  stepPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  thumb: {
    flex: 1,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 2,
  },
  check: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cropGrid: {
    ...StyleSheet.absoluteFillObject,
  },
  gridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  gridLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  filterThumb: {
    width: 70,
    height: 90,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
  },
  filterLabel: {
    position: 'absolute',
    bottom: 4,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  orderCard: {
    width: 80,
    height: 100,
    borderWidth: 1,
    overflow: 'hidden',
  },
  orderBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
