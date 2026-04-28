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
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../../theme/ThemeProvider';
import { useHaptic } from '../../hooks/useHaptic';
import { useUserData } from '../../context/UserDataContext';
import { useToast } from '../../context/ToastContext';
import { ScreenHeader } from '../../components/ScreenHeader';
import { GlassCard } from '../../components/GlassCard';
import { NeuButton } from '../../components/NeuButton';
import { Chip } from '../../components/Chip';
import { SectionHeader } from '../../components/SectionHeader';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { getProfileById, PROFILES } from '../../data/profiles';
import { formatDistance } from '../../utils/formatters';
import type { MatchesStackParamList } from '../../navigation/types';

type Nav = NativeStackNavigationProp<MatchesStackParamList, 'MatchProfile'>;
type Route = RouteProp<MatchesStackParamList, 'MatchProfile'>;
const { width: W } = Dimensions.get('window');
const HERO_HEIGHT = 440;

export const MatchProfileScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { palette, spacing, radius, typography } = useTheme();
  const haptic = useHaptic();
  const toast = useToast();
  const { favorites, toggleFavorite } = useUserData();
  const profile = useMemo(() => getProfileById(route.params.profileId) ?? PROFILES[0]!, [route.params.profileId]);
  const isFavorite = favorites.includes(profile.id);

  const openGallery = (initialIndex: number) => {
    haptic('light');
    (nav.getParent() as any)?.navigate('Discover', { screen: 'PhotoGallery', params: { profileId: profile.id, initialIndex } });
  };

  const openInterest = (interestId: string) => {
    haptic('light');
    (nav.getParent() as any)?.navigate('Discover', { screen: 'InterestPeers', params: { interestId } });
  };

  return (
    <View style={[styles.screen, { backgroundColor: palette.background }]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 200 }}>
        <Pressable onPress={() => openGallery(0)} style={styles.hero}>
          <Image source={{ uri: profile.photos[0]?.uri }} style={StyleSheet.absoluteFill} />
          <LinearGradient colors={['transparent', 'rgba(0,0,0,0.85)']} style={StyleSheet.absoluteFill} />
          <View style={styles.heroFooter}>
            <Text style={[typography.displayMedium, { color: '#fff' }]}>
              {profile.name} <Text style={[typography.h1, { color: '#ffffffcc' }]}>{profile.age}</Text>
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
              <Ionicons name="location" size={14} color="#ffffffcc" />
              <Text style={[typography.caption, { color: '#ffffffcc', marginLeft: 4 }]}>
                {profile.city} · {formatDistance(profile.distanceMiles)}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', marginTop: 8, gap: 6 }}>
              {profile.verified ? (
                <View style={[styles.badge, { backgroundColor: palette.info }]}>
                  <Ionicons name="shield-checkmark" size={12} color="#fff" />
                  <Text style={styles.badgeText}>Verified</Text>
                </View>
              ) : null}
              {profile.premium ? (
                <LinearGradient colors={palette.gradientPremium} style={styles.badge}>
                  <Ionicons name="diamond" size={12} color="#fff" />
                  <Text style={styles.badgeText}>Premium</Text>
                </LinearGradient>
              ) : null}
            </View>
          </View>
        </Pressable>

        <ScreenHeader
          title="Your match"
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
            <Text style={[typography.body, { color: palette.textMuted }]}>{profile.bio}</Text>
          </GlassCard>
        </View>

        <SectionHeader title="Photos" actionLabel="See all" onAction={() => openGallery(0)} icon="images" />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.sm }}
        >
          {profile.photos.map((photo, index) => (
            <AnimatedPressable
              key={photo.id}
              onPress={() => openGallery(index)}
              style={{ borderRadius: radius.lg, overflow: 'hidden', width: W * 0.55, height: W * 0.78 }}
            >
              <Image source={{ uri: photo.uri }} style={StyleSheet.absoluteFill} />
              <LinearGradient colors={['transparent', 'rgba(0,0,0,0.6)']} style={StyleSheet.absoluteFill} />
              <View style={{ position: 'absolute', bottom: 10, left: 10 }}>
                <Text style={[typography.bodyStrong, { color: '#fff' }]}>{photo.caption}</Text>
              </View>
            </AnimatedPressable>
          ))}
        </ScrollView>

        {profile.prompts.map((prompt) => (
          <View key={prompt.id} style={{ paddingHorizontal: spacing.lg, marginTop: spacing.md }}>
            <GlassCard>
              <Text style={[typography.caption, { color: palette.primary, fontWeight: '700', textTransform: 'uppercase' }]}>
                {prompt.question}
              </Text>
              <Text style={[typography.h3, { color: palette.text, marginTop: spacing.sm }]}>{prompt.answer}</Text>
            </GlassCard>
          </View>
        ))}

        <SectionHeader title="Interests" icon="sparkles" />
        <View style={[styles.chipGrid, { paddingHorizontal: spacing.lg }]}>
          {profile.interests.map((i) => (
            <Chip key={i.id} label={i.name} emoji={i.emoji} onPress={() => openInterest(i.id)} />
          ))}
        </View>

        <View style={{ padding: spacing.lg }}>
          <GlassCard>
            <Text style={[typography.h3, { color: palette.text }]}>Keep the momentum</Text>
            <Text style={[typography.caption, { color: palette.textMuted, marginTop: 4 }]}>
              Set a 60-second video call or drop a voice note — fun beats small talk.
            </Text>
            <View style={{ flexDirection: 'row', marginTop: spacing.md, gap: spacing.sm }}>
              <NeuButton
                icon="videocam"
                label="Video call"
                variant="secondary"
                onPress={() => nav.navigate('VideoCall', { profileId: profile.id })}
              />
              <NeuButton
                icon="chatbubble"
                label="Chat"
                onPress={() => nav.navigate('Chat', { profileId: profile.id })}
              />
            </View>
          </GlassCard>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  hero: { width: W, height: HERO_HEIGHT, justifyContent: 'flex-end' },
  heroFooter: { padding: 24 },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingBottom: 8 },
  badge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, flexDirection: 'row', alignItems: 'center', gap: 4 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700', marginLeft: 4 },
});
