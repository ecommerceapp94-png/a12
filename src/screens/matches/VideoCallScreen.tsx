import React, { useEffect, useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeProvider';
import { useHaptic } from '../../hooks/useHaptic';
import { useToast } from '../../context/ToastContext';
import { Avatar } from '../../components/Avatar';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { getProfileById, makeMe, PROFILES } from '../../data/profiles';
import type { MatchesStackParamList } from '../../navigation/types';

type Nav = NativeStackNavigationProp<MatchesStackParamList, 'VideoCall'>;
type Route = RouteProp<MatchesStackParamList, 'VideoCall'>;

type Phase = 'incoming' | 'connecting' | 'ongoing' | 'ended';

export const VideoCallScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { palette, typography, spacing, radius } = useTheme();
  const haptic = useHaptic();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const me = useMemo(() => makeMe(), []);
  const profile = useMemo(() => getProfileById(route.params.profileId) ?? PROFILES[0]!, [route.params.profileId]);

  const [phase, setPhase] = useState<Phase>('incoming');
  const [elapsed, setElapsed] = useState(0);
  const [muted, setMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [speaker, setSpeaker] = useState(true);
  const ring = useSharedValue(0);

  useEffect(() => {
    ring.value = withRepeat(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.ease) }), -1, true);
  }, [ring]);

  useEffect(() => {
    if (phase !== 'ongoing') return;
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [phase]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + ring.value * 0.1 }],
    opacity: 0.4 + ring.value * 0.6,
  }));

  const accept = () => {
    haptic('success');
    setPhase('connecting');
    setTimeout(() => setPhase('ongoing'), 1200);
  };

  const reject = () => {
    haptic('error');
    setPhase('ended');
    setTimeout(() => {
      toast.error('Call rejected', `${profile.name.split(' ')[0]} will try again later`);
      nav.goBack();
    }, 600);
  };

  const endCall = () => {
    haptic('warning');
    setPhase('ended');
    setTimeout(() => nav.goBack(), 400);
  };

  const mmss = (s: number) => `${Math.floor(s / 60)
    .toString()
    .padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <Image source={{ uri: profile.photos[0]?.uri }} style={StyleSheet.absoluteFill} blurRadius={8} />
      <LinearGradient colors={['rgba(0,0,0,0.4)', 'rgba(0,0,0,0.85)']} style={StyleSheet.absoluteFill} />

      <View style={[styles.topBar, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={() => nav.goBack()}>
          <Ionicons name="chevron-down" size={28} color="#fff" />
        </Pressable>
        <View style={{ alignItems: 'center' }}>
          <Text style={[typography.bodyStrong, { color: '#fff' }]}>{profile.name}</Text>
          <Text style={[typography.caption, { color: '#ffffffcc' }]}>
            {phase === 'incoming' && 'Incoming video call…'}
            {phase === 'connecting' && 'Connecting…'}
            {phase === 'ongoing' && mmss(elapsed)}
            {phase === 'ended' && 'Call ended'}
          </Text>
        </View>
        <Ionicons name="information-circle-outline" size={24} color="#fff" />
      </View>

      {phase === 'incoming' ? (
        <View style={styles.centerBlock}>
          <Animated.View style={[{ position: 'absolute', width: 220, height: 220, borderRadius: 110, borderColor: '#fff', borderWidth: 2 }, ringStyle]} />
          <Avatar uri={profile.photos[0]?.uri} name={profile.name} size={160} ring />
          <Text style={[typography.h1, { color: '#fff', marginTop: spacing.lg }]}>{profile.name}</Text>
          <Text style={[typography.body, { color: '#ffffffcc', marginTop: 4 }]}>Video calling you…</Text>
        </View>
      ) : phase === 'connecting' ? (
        <View style={styles.centerBlock}>
          <Avatar uri={profile.photos[0]?.uri} name={profile.name} size={160} ring />
          <Text style={[typography.body, { color: '#fff', marginTop: spacing.lg }]}>Connecting…</Text>
        </View>
      ) : phase === 'ongoing' ? (
        <View style={{ flex: 1 }}>
          {camOff ? null : (
            <Image source={{ uri: profile.photos[0]?.uri }} style={StyleSheet.absoluteFill} />
          )}
          <View style={styles.pipWrap}>
            <Image source={{ uri: me.photos[0]?.uri }} style={styles.pip} />
          </View>
        </View>
      ) : (
        <View style={styles.centerBlock}>
          <Ionicons name="call" size={72} color="#ff4d6d" />
          <Text style={[typography.h2, { color: '#fff', marginTop: spacing.lg }]}>Call ended</Text>
        </View>
      )}

      <BlurView intensity={40} tint="dark" style={[styles.bottomBar, { paddingBottom: insets.bottom + 20 }]}>
        {phase === 'incoming' ? (
          <View style={{ flexDirection: 'row', alignSelf: 'stretch', justifyContent: 'space-around' }}>
            <AnimatedPressable onPress={reject} haptic="error">
              <View style={[styles.endBtn, { backgroundColor: palette.danger }]}>
                <Ionicons name="close" size={28} color="#fff" />
              </View>
              <Text style={[typography.caption, { color: '#ffffffcc', textAlign: 'center', marginTop: 6 }]}>Decline</Text>
            </AnimatedPressable>
            <AnimatedPressable onPress={accept} haptic="success">
              <View style={[styles.endBtn, { backgroundColor: palette.success }]}>
                <Ionicons name="videocam" size={26} color="#fff" />
              </View>
              <Text style={[typography.caption, { color: '#ffffffcc', textAlign: 'center', marginTop: 6 }]}>Accept</Text>
            </AnimatedPressable>
          </View>
        ) : phase === 'ongoing' ? (
          <View style={{ flexDirection: 'row', alignSelf: 'stretch', justifyContent: 'space-between' }}>
            <CallControl icon={muted ? 'mic-off' : 'mic'} label={muted ? 'Unmute' : 'Mute'} onPress={() => setMuted((m) => !m)} active={muted} />
            <CallControl icon={camOff ? 'videocam-off' : 'videocam'} label={camOff ? 'Cam on' : 'Cam off'} onPress={() => setCamOff((c) => !c)} active={camOff} />
            <CallControl icon={speaker ? 'volume-high' : 'volume-mute'} label="Speaker" onPress={() => setSpeaker((s) => !s)} active={!speaker} />
            <CallControl icon="chatbubble" label="Chat" onPress={() => nav.navigate('Chat', { profileId: profile.id })} />
            <AnimatedPressable onPress={endCall} haptic="error">
              <View style={[styles.endBtn, { backgroundColor: palette.danger }]}>
                <Ionicons name="call" size={26} color="#fff" style={{ transform: [{ rotate: '135deg' }] }} />
              </View>
              <Text style={[typography.caption, { color: '#ffffffcc', textAlign: 'center', marginTop: 6 }]}>End</Text>
            </AnimatedPressable>
          </View>
        ) : null}
      </BlurView>
    </View>
  );
};

interface CallControlProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  active?: boolean;
}
const CallControl: React.FC<CallControlProps> = ({ icon, label, onPress, active }) => {
  const { typography } = useTheme();
  return (
    <AnimatedPressable onPress={onPress} haptic="light">
      <View style={[styles.ctrl, { backgroundColor: active ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.12)' }]}>
        <Ionicons name={icon} size={22} color="#fff" />
      </View>
      <Text style={[typography.caption, { color: '#ffffffcc', textAlign: 'center', marginTop: 6 }]}>{label}</Text>
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  topBar: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  centerBlock: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 20,
    overflow: 'hidden',
  },
  endBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctrl: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pipWrap: {
    position: 'absolute',
    right: 16,
    top: 120,
    width: 120,
    height: 160,
    borderRadius: 16,
    overflow: 'hidden',
    borderColor: '#fff',
    borderWidth: 2,
  },
  pip: {
    width: '100%',
    height: '100%',
  },
});
