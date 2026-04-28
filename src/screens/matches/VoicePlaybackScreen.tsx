import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Pressable,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  cancelAnimation,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../../theme/ThemeProvider';
import { useHaptic } from '../../hooks/useHaptic';
import { useUserData } from '../../context/UserDataContext';
import { Avatar } from '../../components/Avatar';
import { GlassCard } from '../../components/GlassCard';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { getProfileById, PROFILES } from '../../data/profiles';
import { formatDuration } from '../../utils/formatters';
import type { MatchesStackParamList } from '../../navigation/types';

type Nav = NativeStackNavigationProp<MatchesStackParamList, 'VoicePlayback'>;
type Route = RouteProp<MatchesStackParamList, 'VoicePlayback'>;

const BARS = 48;

export const VoicePlaybackScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { palette, typography, spacing, radius } = useTheme();
  const haptic = useHaptic();
  const { conversations } = useUserData();
  const profile = useMemo(() => getProfileById(route.params.profileId) ?? PROFILES[0]!, [route.params.profileId]);
  const chat = conversations[`chat_${profile.id}`] ?? [];
  const message = useMemo(() => chat.find((m) => m.id === route.params.messageId), [chat, route.params.messageId]);
  const duration = message?.voiceDurationSec ?? 15;

  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<1 | 1.25 | 1.5 | 2>(1);
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const pulse = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.ease) }), -1, true);
    return () => cancelAnimation(pulse);
  }, [pulse]);

  useEffect(() => {
    if (!playing) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      setElapsed((e) => {
        const next = e + 0.2 * speed;
        if (next >= duration) {
          setPlaying(false);
          return duration;
        }
        return next;
      });
    }, 200);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [playing, speed, duration]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + pulse.value * 0.12 }],
    opacity: 0.55 + pulse.value * 0.3,
  }));

  const progress = elapsed / duration;

  const speeds: (1 | 1.25 | 1.5 | 2)[] = [1, 1.25, 1.5, 2];

  return (
    <View style={[styles.screen, { backgroundColor: palette.background }]}>
      <View style={{ padding: spacing.lg, alignItems: 'center', marginTop: spacing.xxl }}>
        <Animated.View style={[{ position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: `${palette.primary}22`, top: spacing.xxl }, pulseStyle]} />
        <Avatar size={140} uri={profile.photos[0]?.uri} name={profile.name} ring />
        <Text style={[typography.h2, { color: palette.text, marginTop: spacing.md }]}>
          {profile.name.split(' ')[0]}’s voice note
        </Text>
        <Text style={[typography.caption, { color: palette.textMuted, marginTop: 4 }]}>{formatDuration(duration)} · voice message</Text>
      </View>

      <View style={{ paddingHorizontal: spacing.xl }}>
        <GlassCard>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 56 }}>
            {Array.from({ length: BARS }).map((_, i) => {
              const playedBar = i / BARS <= progress;
              const height = 12 + Math.abs(Math.sin(i * 1.3 + profile.name.length)) * 40;
              return (
                <View
                  key={i}
                  style={{
                    width: 3,
                    height,
                    borderRadius: 2,
                    backgroundColor: playedBar ? palette.primary : palette.textFaint,
                  }}
                />
              );
            })}
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.sm }}>
            <Text style={[typography.caption, { color: palette.textMuted }]}>{formatDuration(elapsed)}</Text>
            <Text style={[typography.caption, { color: palette.textMuted }]}>-{formatDuration(Math.max(0, duration - elapsed))}</Text>
          </View>
        </GlassCard>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: spacing.xxl }}>
          <AnimatedPressable haptic="light" onPress={() => setElapsed((e) => Math.max(0, e - 10))}>
            <View style={[styles.controlBtn, { backgroundColor: palette.surfaceAlt }]}>
              <Ionicons name="play-back" size={22} color={palette.text} />
              <Text style={[typography.caption, { color: palette.text, marginTop: 2 }]}>-10s</Text>
            </View>
          </AnimatedPressable>
          <AnimatedPressable
            haptic="medium"
            onPress={() => {
              setPlaying((p) => !p);
              if (elapsed >= duration) setElapsed(0);
            }}
            style={{ marginHorizontal: spacing.xl }}
          >
            <LinearGradient
              colors={palette.gradientLove}
              style={[styles.playBtn]}
            >
              <Ionicons name={playing ? 'pause' : 'play'} size={34} color="#fff" style={{ marginLeft: playing ? 0 : 3 }} />
            </LinearGradient>
          </AnimatedPressable>
          <AnimatedPressable haptic="light" onPress={() => setElapsed((e) => Math.min(duration, e + 10))}>
            <View style={[styles.controlBtn, { backgroundColor: palette.surfaceAlt }]}>
              <Ionicons name="play-forward" size={22} color={palette.text} />
              <Text style={[typography.caption, { color: palette.text, marginTop: 2 }]}>+10s</Text>
            </View>
          </AnimatedPressable>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: spacing.xl, gap: spacing.sm }}>
          {speeds.map((s) => (
            <Pressable
              key={s}
              onPress={() => {
                haptic('selection');
                setSpeed(s);
              }}
              style={[
                styles.speedBtn,
                {
                  backgroundColor: speed === s ? palette.primary : palette.surfaceAlt,
                  borderColor: palette.glassBorder,
                },
              ]}
            >
              <Text
                style={[
                  typography.caption,
                  { color: speed === s ? '#fff' : palette.text, fontWeight: '700' },
                ]}
              >
                {s}×
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={{ alignItems: 'center', marginTop: spacing.xxl }}>
          <Pressable onPress={() => nav.goBack()}>
            <Text style={[typography.caption, { color: palette.textMuted, textDecorationLine: 'underline' }]}>
              Close
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  controlBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 16,
  },
  playBtn: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  speedBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
});
