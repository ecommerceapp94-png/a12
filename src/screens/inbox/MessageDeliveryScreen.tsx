import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../../theme/ThemeProvider';
import { useHaptic } from '../../hooks/useHaptic';
import { useUserData } from '../../context/UserDataContext';
import { ScreenHeader } from '../../components/ScreenHeader';
import { GlassCard } from '../../components/GlassCard';
import { Avatar } from '../../components/Avatar';
import { NeuButton } from '../../components/NeuButton';
import { getProfileById, PROFILES } from '../../data/profiles';
import { formatTimeAgo } from '../../utils/formatters';
import type { InboxStackParamList } from '../../navigation/types';

type Nav = NativeStackNavigationProp<InboxStackParamList, 'MessageDelivery'>;
type Route = RouteProp<InboxStackParamList, 'MessageDelivery'>;

type Stage = 'sent' | 'delivered' | 'read';

const STAGE_ORDER: Stage[] = ['sent', 'delivered', 'read'];

export const MessageDeliveryScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { palette, typography, spacing, radius } = useTheme();
  const haptic = useHaptic();
  const { conversations } = useUserData();
  const profile = useMemo(() => getProfileById(route.params.profileId) ?? PROFILES[0]!, [route.params.profileId]);
  const thread = conversations[`chat_${profile.id}`] ?? [];
  const message = useMemo(() => thread.find((m) => m.id === route.params.messageId), [thread, route.params.messageId]);

  const [stage, setStage] = useState<Stage>('sent');
  const progress = useSharedValue(0);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    timers.push(
      setTimeout(() => {
        setStage('delivered');
        haptic('light');
      }, 900),
    );
    timers.push(
      setTimeout(() => {
        setStage('read');
        haptic('success');
      }, 2200),
    );
    progress.value = withDelay(200, withTiming(1, { duration: 1800, easing: Easing.out(Easing.cubic) }));
    return () => timers.forEach(clearTimeout);
  }, [haptic, progress]);

  const barStyle = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));

  const stageIndex = STAGE_ORDER.indexOf(stage);

  return (
    <View style={{ flex: 1, backgroundColor: palette.background }}>
      <ScreenHeader title="Delivery" subtitle="Tracking your message" onBack={() => nav.goBack()} />

      <View style={{ padding: spacing.lg }}>
        <GlassCard>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Avatar uri={profile.photos[0]?.uri} size={54} name={profile.name} ring />
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <Text style={[typography.h3, { color: palette.text }]}>{profile.name.split(' ')[0]}</Text>
              <Text style={[typography.caption, { color: palette.textMuted }]}>Last active {profile.lastActive}</Text>
            </View>
          </View>

          <View style={{ marginTop: spacing.md }}>
            <Text style={[typography.body, { color: palette.text }]}>{message?.text ?? 'Attachment sent'}</Text>
            <Text style={[typography.caption, { color: palette.textFaint, marginTop: 4 }]}>
              Sent {message ? formatTimeAgo(message.timestamp) : 'just now'}
            </Text>
          </View>
        </GlassCard>

        <View style={{ marginTop: spacing.xl, height: 10, borderRadius: 5, backgroundColor: palette.surfaceAlt, overflow: 'hidden' }}>
          <Animated.View style={[StyleSheet.absoluteFillObject, barStyle]}>
            <LinearGradient
              colors={palette.gradientLove}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        </View>

        <View style={{ marginTop: spacing.lg }}>
          {STAGE_ORDER.map((s, idx) => {
            const reached = idx <= stageIndex;
            const icon = s === 'sent' ? 'checkmark' : s === 'delivered' ? 'checkmark-done' : 'checkmark-done';
            const label = s === 'sent' ? 'Sent' : s === 'delivered' ? 'Delivered' : 'Read';
            const subtitle = s === 'sent' ? 'Message left your device' : s === 'delivered' ? 'Arrived on their device' : `${profile.name.split(' ')[0]} read it`;
            return (
              <View key={s} style={[styles.row, { opacity: reached ? 1 : 0.4 }]}>
                <View
                  style={[
                    styles.circle,
                    {
                      backgroundColor: reached ? palette.primary : palette.surfaceAlt,
                      borderColor: palette.glassBorder,
                    },
                  ]}
                >
                  <Ionicons name={icon as any} size={18} color={reached ? '#fff' : palette.textMuted} />
                </View>
                <View style={{ flex: 1, marginLeft: spacing.md }}>
                  <Text style={[typography.bodyStrong, { color: palette.text }]}>{label}</Text>
                  <Text style={[typography.caption, { color: palette.textMuted, marginTop: 2 }]}>{subtitle}</Text>
                </View>
                <Text style={[typography.caption, { color: palette.textFaint }]}>
                  {reached ? formatTimeAgo(Date.now() - idx * 800) : ''}
                </Text>
              </View>
            );
          })}
        </View>

        <View style={{ marginTop: spacing.xxl, gap: spacing.md }}>
          <NeuButton
            icon="chatbubble"
            label="Back to chat"
            variant="primary"
            fullWidth
            onPress={() => nav.navigate('FullChat', { profileId: profile.id })}
          />
          <NeuButton
            icon="person"
            label="View profile"
            variant="ghost"
            fullWidth
            onPress={() => nav.navigate('QuickProfile', { profileId: profile.id })}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  circle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});
