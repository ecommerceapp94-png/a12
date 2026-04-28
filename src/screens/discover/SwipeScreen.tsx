import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Dimensions,
  Image,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../theme/ThemeProvider';
import { useHaptic } from '../../hooks/useHaptic';
import { useUserData } from '../../context/UserDataContext';
import { useToast } from '../../context/ToastContext';
import { GlassCard } from '../../components/GlassCard';
import { NeuButton } from '../../components/NeuButton';
import { ScreenHeader } from '../../components/ScreenHeader';
import { SkeletonLoader } from '../../components/SkeletonLoader';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { Chip } from '../../components/Chip';
import { PROFILES } from '../../data/profiles';
import type { Profile } from '../../types';
import type { DiscoverStackParamList } from '../../navigation/types';
import { formatDistance } from '../../utils/formatters';
import { SPRING, SPRING_SOFT } from '../../utils/animations';

const { width: W, height: H } = Dimensions.get('window');
const CARD_WIDTH = W - 32;
const CARD_HEIGHT = Math.min(H * 0.68, 640);
const SWIPE_THRESHOLD = W * 0.28;

type SwipeAction = 'like' | 'pass' | 'superlike';
type Nav = NativeStackNavigationProp<DiscoverStackParamList, 'Swipe'>;

export const SwipeScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const { palette, spacing, radius, typography, resolved } = useTheme();
  const haptic = useHaptic();
  const toast = useToast();
  const { like, pass, superlike, rewind, likes, passes, superlikes } = useUserData();
  const insets = useSafeAreaInsets();
  const [queue, setQueue] = useState<Profile[]>(() => PROFILES.slice(0, 40));
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const rotation = useSharedValue(0);
  const overlayLike = useSharedValue(0);
  const overlayPass = useSharedValue(0);
  const overlaySuper = useSharedValue(0);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 650);
    return () => clearTimeout(t);
  }, []);

  const reset = useCallback(() => {
    translateX.value = withSpring(0, SPRING);
    translateY.value = withSpring(0, SPRING);
    rotation.value = withSpring(0, SPRING);
    overlayLike.value = withTiming(0, { duration: 150 });
    overlayPass.value = withTiming(0, { duration: 150 });
    overlaySuper.value = withTiming(0, { duration: 150 });
  }, [overlayLike, overlayPass, overlaySuper, rotation, translateX, translateY]);

  const commit = useCallback(
    (action: SwipeAction) => {
      const [top, ...rest] = queue;
      if (!top) return;
      if (action === 'like') {
        like(top.id);
        haptic('success');
        if (Math.random() > 0.68) {
          nav.navigate('MatchAnimation', { profileId: top.id });
        } else {
          toast.success('Liked', `Good luck with ${top.name.split(' ')[0]}!`);
        }
      } else if (action === 'superlike') {
        superlike(top.id);
        haptic('success');
        nav.navigate('MatchAnimation', { profileId: top.id });
      } else {
        pass(top.id);
        haptic('light');
      }
      setQueue(rest);
      translateX.value = 0;
      translateY.value = 0;
      rotation.value = 0;
      overlayLike.value = 0;
      overlayPass.value = 0;
      overlaySuper.value = 0;
    },
    [haptic, like, nav, overlayLike, overlayPass, overlaySuper, pass, queue, rotation, superlike, toast, translateX, translateY],
  );

  const programmaticSwipe = useCallback(
    (direction: 1 | -1, action: SwipeAction) => {
      translateX.value = withTiming(direction * W, { duration: 260 });
      translateY.value = withTiming(direction === 1 ? -40 : 20, { duration: 260 });
      rotation.value = withTiming(direction * 22, { duration: 260 });
      setTimeout(() => commit(action), 250);
    },
    [commit, rotation, translateX, translateY],
  );

  const pan = Gesture.Pan()
    .onUpdate((e) => {
      translateX.value = e.translationX;
      translateY.value = e.translationY;
      rotation.value = (e.translationX / W) * 18;
      overlayLike.value = interpolate(e.translationX, [0, SWIPE_THRESHOLD], [0, 1], Extrapolation.CLAMP);
      overlayPass.value = interpolate(e.translationX, [-SWIPE_THRESHOLD, 0], [1, 0], Extrapolation.CLAMP);
      overlaySuper.value = interpolate(e.translationY, [-SWIPE_THRESHOLD, 0], [1, 0], Extrapolation.CLAMP);
    })
    .onEnd((e) => {
      const x = e.translationX;
      const y = e.translationY;
      if (x > SWIPE_THRESHOLD) {
        translateX.value = withTiming(W, { duration: 220 });
        rotation.value = withTiming(22, { duration: 220 });
        runOnJS(commit)('like');
      } else if (x < -SWIPE_THRESHOLD) {
        translateX.value = withTiming(-W, { duration: 220 });
        rotation.value = withTiming(-22, { duration: 220 });
        runOnJS(commit)('pass');
      } else if (y < -SWIPE_THRESHOLD) {
        translateY.value = withTiming(-H * 0.6, { duration: 220 });
        runOnJS(commit)('superlike');
      } else {
        translateX.value = withSpring(0, SPRING);
        translateY.value = withSpring(0, SPRING);
        rotation.value = withSpring(0, SPRING);
        overlayLike.value = withTiming(0, { duration: 150 });
        overlayPass.value = withTiming(0, { duration: 150 });
        overlaySuper.value = withTiming(0, { duration: 150 });
      }
    });

  const topStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotate: `${rotation.value}deg` },
    ],
  }));
  const likeBadgeStyle = useAnimatedStyle(() => ({
    opacity: overlayLike.value,
    transform: [{ rotate: '-14deg' }, { scale: 0.8 + overlayLike.value * 0.2 }],
  }));
  const passBadgeStyle = useAnimatedStyle(() => ({
    opacity: overlayPass.value,
    transform: [{ rotate: '14deg' }, { scale: 0.8 + overlayPass.value * 0.2 }],
  }));
  const superBadgeStyle = useAnimatedStyle(() => ({
    opacity: overlaySuper.value,
    transform: [{ scale: 0.8 + overlaySuper.value * 0.2 }],
  }));

  const stacked = useMemo(() => queue.slice(1, 4), [queue]);
  const top = queue[0];

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setQueue(PROFILES.slice(0, 40).sort(() => Math.random() - 0.5));
      setRefreshing(false);
      haptic('success');
      toast.success('Fresh batch', 'New profiles curated for you');
    }, 900);
  }, [haptic, toast]);

  const onRewind = () => {
    const popped = rewind();
    if (popped) {
      setQueue((prev) => {
        const found = PROFILES.find((p) => p.id === popped.profileId);
        return found ? [found, ...prev] : prev;
      });
      haptic('medium');
      toast.info('Rewound', 'Your last swipe is back');
    } else {
      haptic('warning');
      toast.error('Nothing to rewind', 'Swipe something first');
    }
  };

  const renderCard = (profile: Profile, isTop: boolean) => (
    <Pressable
      onPress={() => {
        haptic('light');
        nav.navigate('ProfileDetail', { profileId: profile.id });
      }}
      style={{ flex: 1 }}
    >
      <View style={styles.cardInner}>
        <Image source={{ uri: profile.photos[0]?.uri }} style={StyleSheet.absoluteFill} />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.1)', 'rgba(0,0,0,0.85)']}
          locations={[0.4, 0.65, 1]}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.cardTopBadges}>
          {profile.verified ? (
            <View style={[styles.badge, { backgroundColor: palette.info }]}>
              <Ionicons name="checkmark" size={12} color="#fff" />
              <Text style={styles.badgeText}>Verified</Text>
            </View>
          ) : null}
          {profile.premium ? (
            <LinearGradient colors={palette.gradientPremium} style={styles.badge}>
              <Ionicons name="diamond" size={12} color="#fff" />
              <Text style={styles.badgeText}>Premium</Text>
            </LinearGradient>
          ) : null}
          {profile.superLikedYou ? (
            <View style={[styles.badge, { backgroundColor: palette.superlike }]}>
              <Ionicons name="star" size={12} color="#fff" />
              <Text style={styles.badgeText}>Liked you</Text>
            </View>
          ) : null}
        </View>
        <View style={[styles.cardBottom, { padding: spacing.lg }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
            <Text style={[typography.h1, { color: '#fff' }]}>
              {profile.name.split(' ')[0]} <Text style={typography.h2}>{profile.age}</Text>
            </Text>
            <View style={{ width: 8 }} />
            {profile.verified ? <Ionicons name="shield-checkmark" size={20} color="#70d6ff" /> : null}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <Ionicons name="location" size={14} color="#ffffffcc" />
            <Text style={[typography.caption, { color: '#ffffffcc', marginLeft: 4 }]}>
              {profile.city} · {formatDistance(profile.distanceMiles)}
            </Text>
          </View>
          <Text numberOfLines={2} style={[typography.body, { color: '#ffffffee' }]}>
            {profile.bio}
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingVertical: spacing.sm, gap: spacing.xs }}
            style={{ marginTop: spacing.sm }}
          >
            {profile.interests.slice(0, 6).map((interest) => (
              <Chip
                key={interest.id}
                label={interest.name}
                emoji={interest.emoji}
                onPress={() => {
                  if (isTop) nav.navigate('InterestPeers', { interestId: interest.id });
                }}
                tone="ghost"
              />
            ))}
          </ScrollView>
          <Pressable
            onPress={() => {
              haptic('selection');
              nav.navigate('PhotoGallery', { profileId: profile.id, initialIndex: 0 });
            }}
            style={[styles.galleryHint, { backgroundColor: palette.glass, borderColor: palette.glassBorder }]}
          >
            <Ionicons name="images" size={14} color="#fff" />
            <Text style={[typography.caption, { color: '#fff', marginLeft: 6 }]}>
              {profile.photos.length} photos · tap to zoom
            </Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );

  return (
    <View style={[styles.screen, { backgroundColor: palette.background }]}>
      <ScreenHeader
        title="Discover"
        subtitle={`${queue.length} new profiles nearby`}
        rightIcon="options"
        onRightPress={() => nav.getParent()?.navigate('Settings' as never)}
      />
      <ScrollView
        contentContainerStyle={{ paddingBottom: 160 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.primary} />}
      >
        <View style={[styles.statsRow, { paddingHorizontal: spacing.lg, paddingTop: spacing.md }]}>
          <StatPill icon="heart" value={likes.length} label="Likes" tint={palette.like} />
          <StatPill icon="star" value={superlikes.length} label="Super likes" tint={palette.superlike} />
          <StatPill icon="close-circle" value={passes.length} label="Passed" tint={palette.pass} />
        </View>

        <View style={[styles.cardWrap, { height: CARD_HEIGHT + 40, marginTop: spacing.md }]}>
          {stacked.reverse().map((profile, index) => (
            <View
              key={profile.id}
              style={[
                styles.card,
                {
                  width: CARD_WIDTH,
                  height: CARD_HEIGHT,
                  borderRadius: radius.xxl,
                  transform: [{ translateY: (stacked.length - index) * 10 }, { scale: 1 - (stacked.length - index) * 0.03 }],
                  opacity: 1 - (stacked.length - index) * 0.15,
                },
              ]}
            >
              {renderCard(profile, false)}
            </View>
          ))}

          {loading ? (
            <View style={[styles.card, { width: CARD_WIDTH, height: CARD_HEIGHT, borderRadius: radius.xxl, backgroundColor: palette.surfaceAlt, overflow: 'hidden' }]}>
              <SkeletonLoader width="100%" height={CARD_HEIGHT * 0.72} radius={0} />
              <View style={{ padding: spacing.lg }}>
                <SkeletonLoader height={24} width="55%" />
                <View style={{ height: 10 }} />
                <SkeletonLoader height={14} width="75%" />
                <View style={{ height: 10 }} />
                <SkeletonLoader height={14} width="85%" />
              </View>
            </View>
          ) : top ? (
            <GestureDetector gesture={pan}>
              <Animated.View
                style={[
                  styles.card,
                  topStyle,
                  {
                    width: CARD_WIDTH,
                    height: CARD_HEIGHT,
                    borderRadius: radius.xxl,
                  },
                ]}
              >
                {renderCard(top, true)}
                <Animated.View style={[styles.stampWrap, { top: 40, left: 20 }, likeBadgeStyle]}>
                  <Stamp label="LIKE" color={palette.like} />
                </Animated.View>
                <Animated.View style={[styles.stampWrap, { top: 40, right: 20 }, passBadgeStyle]}>
                  <Stamp label="NOPE" color={palette.pass} />
                </Animated.View>
                <Animated.View style={[styles.stampWrap, { top: 90, alignSelf: 'center' }, superBadgeStyle]}>
                  <Stamp label="SUPER" color={palette.superlike} />
                </Animated.View>
              </Animated.View>
            </GestureDetector>
          ) : (
            <GlassCard style={{ width: CARD_WIDTH, height: CARD_HEIGHT, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="sparkles" size={42} color={palette.primary} />
              <Text style={[typography.h2, { color: palette.text, marginTop: spacing.md }]}>You’re all caught up</Text>
              <Text style={[typography.body, { color: palette.textMuted, marginTop: spacing.sm, textAlign: 'center' }]}>
                Pull to refresh for a new curated batch, or widen your filters to meet more people.
              </Text>
              <NeuButton label="Refresh" icon="refresh" onPress={onRefresh} style={{ marginTop: spacing.lg }} />
            </GlassCard>
          )}
        </View>

        <View style={[styles.actionsRow, { paddingHorizontal: spacing.lg }]}>
          <ActionButton icon="refresh" color={palette.boost} label="Rewind" onPress={onRewind} />
          <ActionButton
            icon="close"
            color={palette.pass}
            size="lg"
            label="Pass"
            onPress={() => top && programmaticSwipe(-1, 'pass')}
          />
          <ActionButton
            icon="star"
            color={palette.superlike}
            size="lg"
            label="Super"
            onPress={() => top && programmaticSwipe(1, 'superlike')}
          />
          <ActionButton
            icon="heart"
            color={palette.like}
            size="lg"
            label="Like"
            onPress={() => top && programmaticSwipe(1, 'like')}
          />
          <ActionButton
            icon="flash"
            color={palette.boost}
            label="Boost"
            onPress={() => {
              haptic('medium');
              toast.info('Boost ready', 'You’ll be top of stack for 30m — upgrade to use boosts.');
              nav.getParent()?.navigate('Settings' as never);
            }}
          />
        </View>

        <View style={{ padding: spacing.lg, paddingTop: spacing.xxl }}>
          <GlassCard>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <LinearGradient
                colors={palette.gradientPremium}
                style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }}
              >
                <Ionicons name="sparkles" size={22} color="#fff" />
              </LinearGradient>
              <View style={{ marginLeft: spacing.md, flex: 1 }}>
                <Text style={[typography.h3, { color: palette.text }]}>See everyone who liked you</Text>
                <Text style={[typography.caption, { color: palette.textMuted, marginTop: 4 }]}>
                  Unlock full list with DateX Gold — free for 7 days.
                </Text>
              </View>
              <NeuButton
                label="Try"
                size="sm"
                haptic="medium"
                onPress={() => nav.getParent()?.navigate('Settings' as never)}
              />
            </View>
          </GlassCard>
        </View>
      </ScrollView>
      <BlurView
        intensity={Platform.OS === 'android' ? 25 : 35}
        tint={resolved}
        style={{ position: 'absolute', top: insets.top + 64, left: 16, right: 16, borderRadius: 16, overflow: 'hidden', display: 'none' }}
      />
    </View>
  );
};

interface StatPillProps {
  icon: keyof typeof Ionicons.glyphMap;
  value: number;
  label: string;
  tint: string;
}

const StatPill: React.FC<StatPillProps> = ({ icon, value, label, tint }) => {
  const { palette, spacing, radius, typography } = useTheme();
  return (
    <GlassCard
      style={{ flex: 1, marginHorizontal: 4 }}
      padding={spacing.md}
      radiusOverride={radius.lg}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: `${tint}22`,
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 8,
          }}
        >
          <Ionicons name={icon} size={16} color={tint} />
        </View>
        <View>
          <Text style={[typography.h3, { color: palette.text }]}>{value}</Text>
          <Text style={[typography.caption, { color: palette.textMuted }]}>{label}</Text>
        </View>
      </View>
    </GlassCard>
  );
};

interface ActionButtonProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  color: string;
  onPress: () => void;
  size?: 'md' | 'lg';
}

const ActionButton: React.FC<ActionButtonProps> = ({ icon, label, color, onPress, size = 'md' }) => {
  const { palette, typography } = useTheme();
  const diameter = size === 'lg' ? 68 : 54;
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <View style={{ alignItems: 'center' }}>
      <AnimatedPressable
        haptic="medium"
        scaleTo={0.88}
        onPress={() => {
          scale.value = withSpring(1.1, SPRING_SOFT, () => {
            scale.value = withSpring(1, SPRING_SOFT);
          });
          onPress();
        }}
        style={[
          styles.actionBtn,
          animStyle,
          {
            width: diameter,
            height: diameter,
            borderRadius: diameter / 2,
            backgroundColor: palette.surface,
            borderColor: `${color}33`,
          },
        ]}
      >
        <Ionicons name={icon} size={size === 'lg' ? 28 : 22} color={color} />
      </AnimatedPressable>
      <Text style={[typography.caption, { color: palette.textMuted, marginTop: 6 }]}>{label}</Text>
    </View>
  );
};

interface StampProps {
  label: string;
  color: string;
}
const Stamp: React.FC<StampProps> = ({ label, color }) => (
  <View style={[styles.stamp, { borderColor: color }]}>
    <Text style={[styles.stampText, { color }]}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  cardWrap: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    position: 'relative',
  },
  card: {
    position: 'absolute',
    backgroundColor: '#111',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 16 },
    shadowRadius: 24,
    elevation: 14,
  },
  cardInner: {
    flex: 1,
    borderRadius: 28,
    overflow: 'hidden',
  },
  cardTopBadges: {
    position: 'absolute',
    top: 16,
    left: 16,
    flexDirection: 'row',
    gap: 6,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 4,
  },
  cardBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  galleryHint: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    marginTop: 8,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  actionBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 10,
    elevation: 6,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stampWrap: {
    position: 'absolute',
  },
  stamp: {
    borderWidth: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  stampText: {
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 2,
  },
});
