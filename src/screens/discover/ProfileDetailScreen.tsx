import React, { useMemo } from 'react';
import {
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../../theme/ThemeProvider';
import { useHaptic } from '../../hooks/useHaptic';
import { useUserData } from '../../context/UserDataContext';
import { useToast } from '../../context/ToastContext';
import { GlassCard } from '../../components/GlassCard';
import { NeuButton } from '../../components/NeuButton';
import { ScreenHeader } from '../../components/ScreenHeader';
import { Chip } from '../../components/Chip';
import { SectionHeader } from '../../components/SectionHeader';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { getProfileById, PROFILES } from '../../data/profiles';
import type { DiscoverStackParamList } from '../../navigation/types';
import { formatDistance } from '../../utils/formatters';

const { width: W } = Dimensions.get('window');
const HERO_HEIGHT = 480;

type Nav = NativeStackNavigationProp<DiscoverStackParamList, 'ProfileDetail'>;
type Route = RouteProp<DiscoverStackParamList, 'ProfileDetail'>;

export const ProfileDetailScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { palette, spacing, radius, typography, resolved } = useTheme();
  const haptic = useHaptic();
  const { favorites, toggleFavorite, like, pass, superlike } = useUserData();
  const toast = useToast();

  // Fall back to first profile when navigated with a stale id (e.g. rewinded).
  const profile = useMemo(() => {
    const direct = getProfileById(route.params.profileId);
    if (direct) return direct;
    const cleanedId = route.params.profileId.split('_')[0] + '_' + route.params.profileId.split('_')[1];
    return getProfileById(cleanedId) ?? PROFILES[0]!;
  }, [route.params.profileId]);

  const scroll = useSharedValue(0);
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (e) => {
      scroll.value = e.contentOffset.y;
    },
  });

  const heroStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(scroll.value, [-HERO_HEIGHT, 0, HERO_HEIGHT], [-HERO_HEIGHT / 2, 0, HERO_HEIGHT / 3], Extrapolation.CLAMP),
      },
      {
        scale: interpolate(scroll.value, [-HERO_HEIGHT, 0], [1.6, 1], Extrapolation.CLAMP),
      },
    ],
  }));

  const headerOverlay = useAnimatedStyle(() => ({
    opacity: interpolate(scroll.value, [0, HERO_HEIGHT * 0.6], [0, 1], Extrapolation.CLAMP),
  }));

  const isFavorite = favorites.includes(profile.id);

  return (
    <View style={[styles.screen, { backgroundColor: palette.background }]}>
      <Animated.View style={[StyleSheet.absoluteFillObject, { zIndex: 2 }, headerOverlay]}>
        <BlurView intensity={50} tint={resolved} style={{ height: 120 }}>
          <View style={{ paddingTop: 40, paddingHorizontal: spacing.lg, paddingBottom: spacing.md }}>
            <Text style={[typography.h3, { color: palette.text }]}>{profile.name}</Text>
            <Text style={[typography.caption, { color: palette.textMuted }]}>{profile.city}</Text>
          </View>
        </BlurView>
      </Animated.View>

      <Animated.ScrollView onScroll={scrollHandler} scrollEventThrottle={16} contentContainerStyle={{ paddingBottom: 200 }}>
        <Pressable
          onPress={() => {
            haptic('light');
            nav.navigate('PhotoGallery', { profileId: profile.id, initialIndex: 0 });
          }}
        >
          <Animated.View style={[styles.hero, heroStyle]}>
            <Image source={{ uri: profile.photos[0]?.uri }} style={StyleSheet.absoluteFill} />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.85)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.heroFooter}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={[typography.displayMedium, { color: '#fff' }]}>{profile.name}</Text>
                <Text style={[typography.h1, { color: '#ffffffcc', marginLeft: 8 }]}>{profile.age}</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                <Ionicons name="location" size={14} color="#ffffffcc" />
                <Text style={[typography.caption, { color: '#ffffffcc', marginLeft: 4 }]}>
                  {profile.city} · {formatDistance(profile.distanceMiles)}
                </Text>
                {profile.verified ? (
                  <>
                    <View style={{ width: 12 }} />
                    <Ionicons name="shield-checkmark" size={14} color="#70d6ff" />
                    <Text style={[typography.caption, { color: '#ffffffcc', marginLeft: 4 }]}>Verified</Text>
                  </>
                ) : null}
              </View>
            </View>
          </Animated.View>
        </Pressable>

        <ScreenHeader
          title="Profile"
          onBack={() => nav.goBack()}
          rightIcon={isFavorite ? 'heart' : 'heart-outline'}
          onRightPress={() => {
            haptic(isFavorite ? 'light' : 'medium');
            toggleFavorite(profile.id);
            toast.success(isFavorite ? 'Removed from favorites' : 'Added to favorites');
          }}
          transparent
        />

        <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.md }}>
          <GlassCard>
            <Text style={[typography.h3, { color: palette.text }]}>About {profile.name.split(' ')[0]}</Text>
            <Text style={[typography.body, { color: palette.textMuted, marginTop: spacing.sm }]}>{profile.bio}</Text>
            <View style={styles.grid}>
              <InfoRow icon="briefcase" label={profile.job ?? 'Career'} detail={profile.company ?? ''} />
              <InfoRow icon="school" label="Studied at" detail={profile.school ?? ''} />
              <InfoRow icon="wine" label="Drinking" detail={profile.drinking ?? 'n/a'} />
              <InfoRow icon="cloud" label="Smoking" detail={profile.smoking ?? 'n/a'} />
              <InfoRow icon="language" label="Languages" detail={profile.languages?.join(', ') ?? ''} />
              <InfoRow icon="sparkles" label="Zodiac" detail={profile.zodiac ?? ''} />
              <InfoRow icon="person" label="Height" detail={profile.height ? `${profile.height} cm` : ''} />
              <InfoRow icon="time" label="Active" detail={profile.lastActive ?? ''} />
            </View>
          </GlassCard>
        </View>

        <SectionHeader
          title="Photos"
          actionLabel={`View all ${profile.photos.length}`}
          onAction={() => nav.navigate('PhotoGallery', { profileId: profile.id, initialIndex: 0 })}
          icon="images"
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.sm }}>
          {profile.photos.map((photo, index) => (
            <AnimatedPressable
              key={photo.id}
              haptic="light"
              onPress={() => nav.navigate('PhotoGallery', { profileId: profile.id, initialIndex: index })}
              style={{ borderRadius: radius.lg, overflow: 'hidden', width: W * 0.58, height: W * 0.82, marginRight: spacing.sm }}
            >
              <Image source={{ uri: photo.uri }} style={StyleSheet.absoluteFill} />
              <LinearGradient colors={['transparent', 'rgba(0,0,0,0.75)']} style={StyleSheet.absoluteFill} />
              <View style={{ position: 'absolute', bottom: 12, left: 12, right: 12 }}>
                <Text style={[typography.bodyStrong, { color: '#fff' }]}>{photo.caption}</Text>
                <Text style={[typography.caption, { color: '#ffffffcc' }]}>Tap to zoom</Text>
              </View>
            </AnimatedPressable>
          ))}
        </ScrollView>

        {profile.prompts.map((prompt) => (
          <View key={prompt.id} style={{ paddingHorizontal: spacing.lg, marginTop: spacing.md }}>
            <GlassCard>
              <Text style={[typography.caption, { color: palette.primary, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.2 }]}>
                {prompt.question}
              </Text>
              <Text style={[typography.h3, { color: palette.text, marginTop: spacing.sm }]}>{prompt.answer}</Text>
              <AnimatedPressable
                haptic="selection"
                onPress={() => toast.info('Reaction sent', `You liked ${profile.name.split(' ')[0]}’s answer`)}
                style={[styles.likePrompt, { borderColor: palette.glassBorder }]}
              >
                <Ionicons name="heart-outline" size={16} color={palette.primary} />
                <Text style={[typography.caption, { color: palette.primary, marginLeft: 6, fontWeight: '600' }]}>
                  Like this answer
                </Text>
              </AnimatedPressable>
            </GlassCard>
          </View>
        ))}

        <SectionHeader title="Interests" subtitle="Tap to see who else shares this" icon="sparkles" />
        <View style={[styles.chipGrid, { paddingHorizontal: spacing.lg }]}>
          {profile.interests.map((interest) => (
            <Chip
              key={interest.id}
              label={interest.name}
              emoji={interest.emoji}
              onPress={() => nav.navigate('InterestPeers', { interestId: interest.id })}
            />
          ))}
        </View>

        <SectionHeader title="Mutuals" subtitle="Shared friends and interests" icon="people" />
        <View style={{ paddingHorizontal: spacing.lg }}>
          <GlassCard>
            <Text style={[typography.body, { color: palette.textMuted }]}>
              You both love <Text style={{ color: palette.primary, fontWeight: '700' }}>{profile.interests[0]?.name}</Text> and
              {' '}
              <Text style={{ color: palette.primary, fontWeight: '700' }}>{profile.interests[1]?.name ?? 'coffee'}</Text>.
              3 mutual friends: <Text style={{ fontWeight: '700', color: palette.text }}>Aarav, Meera, Ishaan</Text>.
            </Text>
          </GlassCard>
        </View>

        <View style={[styles.actionsRow, { padding: spacing.lg }]}>
          <NeuButton
            icon="close"
            label="Pass"
            variant="ghost"
            onPress={() => {
              pass(profile.id);
              haptic('light');
              nav.goBack();
            }}
            fullWidth
            style={{ flex: 1, marginRight: 8 }}
          />
          <NeuButton
            icon="star"
            label="Super"
            variant="secondary"
            onPress={() => {
              superlike(profile.id);
              nav.navigate('MatchAnimation', { profileId: profile.id });
            }}
            style={{ flex: 1, marginRight: 8 }}
          />
          <NeuButton
            icon="heart"
            label="Like"
            variant="primary"
            onPress={() => {
              like(profile.id);
              haptic('success');
              if (Math.random() > 0.45) nav.navigate('MatchAnimation', { profileId: profile.id });
              else toast.success('Liked!', `Nova will let you know if ${profile.name.split(' ')[0]} likes you back`);
            }}
            style={{ flex: 1 }}
          />
        </View>

        <View style={{ paddingHorizontal: spacing.lg }}>
          <GlassCard>
            <Text style={[typography.h3, { color: palette.text }]}>Report or block</Text>
            <Text style={[typography.caption, { color: palette.textMuted, marginTop: 4 }]}>
              Something feel off? We won’t tell {profile.name.split(' ')[0]}.
            </Text>
            <View style={{ flexDirection: 'row', marginTop: spacing.md, gap: spacing.sm }}>
              <NeuButton label="Block" icon="hand-right" variant="ghost" onPress={() => toast.info('Blocked')} />
              <NeuButton label="Report" icon="flag" variant="ghost" onPress={() => toast.info('Reported')} />
            </View>
          </GlassCard>
        </View>
      </Animated.ScrollView>
    </View>
  );
};

interface InfoRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  detail: string;
}
const InfoRow: React.FC<InfoRowProps> = ({ icon, label, detail }) => {
  const { palette, typography } = useTheme();
  if (!detail) return null;
  return (
    <View style={styles.infoRow}>
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 16,
          backgroundColor: `${palette.primary}22`,
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 10,
        }}
      >
        <Ionicons name={icon} size={16} color={palette.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[typography.caption, { color: palette.textMuted }]}>{label}</Text>
        <Text style={[typography.bodyStrong, { color: palette.text }]}>{detail}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  hero: {
    width: W,
    height: HERO_HEIGHT,
    justifyContent: 'flex-end',
  },
  heroFooter: {
    padding: 24,
  },
  grid: {
    marginTop: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingBottom: 8,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  likePrompt: {
    marginTop: 12,
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
});
