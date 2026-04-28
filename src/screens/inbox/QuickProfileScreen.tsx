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
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useTheme } from '../../theme/ThemeProvider';
import { useHaptic } from '../../hooks/useHaptic';
import { useUserData } from '../../context/UserDataContext';
import { useToast } from '../../context/ToastContext';
import { GlassCard } from '../../components/GlassCard';
import { NeuButton } from '../../components/NeuButton';
import { Chip } from '../../components/Chip';
import { Avatar } from '../../components/Avatar';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { getProfileById, PROFILES } from '../../data/profiles';
import { formatDistance } from '../../utils/formatters';
import type { InboxStackParamList } from '../../navigation/types';

type Nav = NativeStackNavigationProp<InboxStackParamList, 'QuickProfile'>;
type Route = RouteProp<InboxStackParamList, 'QuickProfile'>;
const { height: H } = Dimensions.get('window');

export const QuickProfileScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { palette, spacing, radius, typography, resolved } = useTheme();
  const haptic = useHaptic();
  const toast = useToast();
  const { favorites, toggleFavorite } = useUserData();
  const profile = useMemo(() => getProfileById(route.params.profileId) ?? PROFILES[0]!, [route.params.profileId]);
  const isFav = favorites.includes(profile.id);

  return (
    <View style={styles.root}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => nav.goBack()}>
        <BlurView intensity={40} tint={resolved} style={StyleSheet.absoluteFill} />
      </Pressable>
      <Animated.View entering={FadeInUp.springify().damping(14)} style={[styles.sheetWrap, { paddingBottom: spacing.xxxl }]}>
        <View style={[styles.sheet, { backgroundColor: palette.surfaceElevated, borderTopLeftRadius: 32, borderTopRightRadius: 32 }]}>
          <View style={[styles.handle, { backgroundColor: palette.textFaint }]} />
          <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Avatar uri={profile.photos[0]?.uri} name={profile.name} size={76} ring online />
              <View style={{ flex: 1, marginLeft: spacing.md }}>
                <Text style={[typography.h2, { color: palette.text }]}>
                  {profile.name.split(' ')[0]}, {profile.age}
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                  <Ionicons name="location" size={14} color={palette.textMuted} />
                  <Text style={[typography.caption, { color: palette.textMuted, marginLeft: 4 }]}>
                    {profile.city} · {formatDistance(profile.distanceMiles)}
                  </Text>
                </View>
                <Text style={[typography.caption, { color: palette.textMuted, marginTop: 2 }]}>
                  {profile.job} at {profile.company}
                </Text>
              </View>
              <Pressable
                onPress={() => {
                  haptic('selection');
                  toggleFavorite(profile.id);
                  toast.success(isFav ? 'Removed' : 'Saved');
                }}
              >
                <Ionicons name={isFav ? 'heart' : 'heart-outline'} size={22} color={palette.primary} />
              </Pressable>
            </View>

            <View style={{ flexDirection: 'row', marginTop: spacing.lg, gap: spacing.sm }}>
              <Stat icon="eye" label="Viewed" value="12" color={palette.info} />
              <Stat icon="flame" label="Matches" value="4" color={palette.primary} />
              <Stat icon="sparkles" label="Mutuals" value={`${profile.interests.slice(0, 3).length}`} color={palette.accent} />
            </View>

            <Text style={[typography.body, { color: palette.text, marginTop: spacing.lg }]}>{profile.bio}</Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: spacing.sm, paddingVertical: spacing.md }}
            >
              {profile.photos.map((photo, idx) => (
                <AnimatedPressable
                  key={photo.id}
                  haptic="light"
                  onPress={() => {
                    (nav.getParent() as any)?.navigate('Discover', { screen: 'PhotoGallery', params: { profileId: profile.id, initialIndex: idx } });
                  }}
                  style={{ borderRadius: radius.lg, overflow: 'hidden', width: 120, height: 160 }}
                >
                  <Image source={{ uri: photo.uri }} style={StyleSheet.absoluteFill} />
                  <LinearGradient colors={['transparent', 'rgba(0,0,0,0.6)']} style={StyleSheet.absoluteFill} />
                </AnimatedPressable>
              ))}
            </ScrollView>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {profile.interests.map((i) => (
                <Chip
                  key={i.id}
                  label={i.name}
                  emoji={i.emoji}
                  onPress={() => {
                    (nav.getParent() as any)?.navigate('Discover', { screen: 'InterestPeers', params: { interestId: i.id } });
                  }}
                />
              ))}
            </View>

            <GlassCard style={{ marginTop: spacing.lg }}>
              <Text style={[typography.h3, { color: palette.text }]}>Quick actions</Text>
              <View style={{ flexDirection: 'row', marginTop: spacing.md, gap: spacing.sm }}>
                <NeuButton
                  icon="chatbubble"
                  label="Chat"
                  onPress={() => nav.navigate('FullChat', { profileId: profile.id })}
                />
                <NeuButton
                  icon="videocam"
                  label="Video call"
                  variant="secondary"
                  onPress={() => {
                    (nav.getParent() as any)?.navigate('Matches', { screen: 'VideoCall', params: { profileId: profile.id } });
                  }}
                />
              </View>
              <View style={{ flexDirection: 'row', marginTop: spacing.sm, gap: spacing.sm }}>
                <NeuButton
                  icon="person"
                  label="Full profile"
                  variant="ghost"
                  onPress={() => {
                    (nav.getParent() as any)?.navigate('Matches', { screen: 'MatchProfile', params: { profileId: profile.id } });
                  }}
                />
                <NeuButton icon="share-social" label="Share" variant="ghost" onPress={() => toast.info('Shared')} />
              </View>
            </GlassCard>
          </ScrollView>
        </View>
      </Animated.View>
    </View>
  );
};

interface StatProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  color: string;
}
const Stat: React.FC<StatProps> = ({ icon, label, value, color }) => {
  const { palette, typography, radius } = useTheme();
  return (
    <View style={[styles.stat, { borderRadius: radius.lg, backgroundColor: palette.surfaceAlt, borderColor: palette.glassBorder }]}>
      <Ionicons name={icon} size={18} color={color} />
      <Text style={[typography.h3, { color: palette.text, marginTop: 4 }]}>{value}</Text>
      <Text style={[typography.caption, { color: palette.textMuted }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  sheetWrap: {},
  sheet: {
    maxHeight: H * 0.88,
    paddingTop: 12,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: -6 },
    elevation: 18,
  },
  handle: {
    alignSelf: 'center',
    width: 46,
    height: 5,
    borderRadius: 3,
    opacity: 0.5,
    marginBottom: 4,
  },
  stat: {
    flex: 1,
    borderWidth: 1,
    padding: 12,
    alignItems: 'center',
  },
});
