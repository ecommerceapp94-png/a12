import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  RefreshControl,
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
import { ScreenHeader } from '../../components/ScreenHeader';
import { GlassCard } from '../../components/GlassCard';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { SkeletonLoader } from '../../components/SkeletonLoader';
import { Chip } from '../../components/Chip';
import { PROFILES } from '../../data/profiles';
import { INTERESTS_BY_ID } from '../../data/interests';
import type { DiscoverStackParamList } from '../../navigation/types';
import { formatDistance } from '../../utils/formatters';

type Nav = NativeStackNavigationProp<DiscoverStackParamList, 'InterestPeers'>;
type Route = RouteProp<DiscoverStackParamList, 'InterestPeers'>;

export const InterestPeersScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { palette, spacing, radius, typography } = useTheme();
  const haptic = useHaptic();
  const interest = INTERESTS_BY_ID.get(route.params.interestId);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 750);
    return () => clearTimeout(t);
  }, []);

  const matches = useMemo(() => {
    return PROFILES.filter((p) => p.interests.some((i) => i.id === route.params.interestId));
  }, [route.params.interestId]);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 700);
  };

  const renderItem = ({ item, index }: { item: (typeof matches)[number]; index: number }) => (
    <AnimatedPressable
      haptic="light"
      onPress={() => nav.navigate('ProfileDetail', { profileId: item.id })}
      style={{ flex: 1, margin: spacing.xs }}
    >
      <View
        style={[
          styles.tile,
          { borderRadius: radius.lg, backgroundColor: palette.surface, borderColor: palette.glassBorder },
        ]}
      >
        <Image source={{ uri: item.photos[0]?.uri }} style={{ width: '100%', aspectRatio: 0.75 }} />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.65)']}
          style={{ position: 'absolute', left: 0, right: 0, top: '50%', bottom: 0 }}
        />
        <View style={[styles.tileFooter]}>
          <Text numberOfLines={1} style={[typography.bodyStrong, { color: '#fff' }]}>
            {item.name.split(' ')[0]}, {item.age}
          </Text>
          <Text style={[typography.caption, { color: '#ffffffcc' }]} numberOfLines={1}>
            {formatDistance(item.distanceMiles)} · {item.city}
          </Text>
        </View>
        {item.verified ? (
          <View style={styles.verified}>
            <Ionicons name="shield-checkmark" size={14} color="#70d6ff" />
          </View>
        ) : null}
        {index < 3 ? (
          <LinearGradient colors={palette.gradientLove} style={styles.topPick}>
            <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700', letterSpacing: 1 }}>TOP PICK</Text>
          </LinearGradient>
        ) : null}
      </View>
    </AnimatedPressable>
  );

  return (
    <View style={{ flex: 1, backgroundColor: palette.background }}>
      <ScreenHeader
        title={interest?.name ?? 'Shared interest'}
        subtitle={`${matches.length} people match`}
        onBack={() => nav.goBack()}
      />
      <FlatList
        data={loading ? [] : matches}
        keyExtractor={(p) => p.id}
        numColumns={2}
        contentContainerStyle={{ padding: spacing.md, paddingBottom: 200 }}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
        renderItem={renderItem}
        ListHeaderComponent={
          <View style={{ marginBottom: spacing.md }}>
            <GlassCard>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <LinearGradient
                  colors={palette.gradientA}
                  style={{ width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Text style={{ fontSize: 28 }}>{interest?.emoji ?? '✨'}</Text>
                </LinearGradient>
                <View style={{ flex: 1, marginLeft: spacing.md }}>
                  <Text style={[typography.h2, { color: palette.text }]}>{interest?.name}</Text>
                  <Text style={[typography.caption, { color: palette.textMuted, marginTop: 4 }]}>
                    Meet more singles who love {interest?.name?.toLowerCase()}. Results update as you swipe.
                  </Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', marginTop: spacing.md, gap: spacing.xs, flexWrap: 'wrap' }}>
                <Chip label="Online now" icon="radio" onPress={() => haptic('selection')} />
                <Chip label="Verified" icon="checkmark" onPress={() => haptic('selection')} />
                <Chip label="Under 5mi" icon="navigate" onPress={() => haptic('selection')} />
                <Chip label="New this week" icon="sparkles" onPress={() => haptic('selection')} />
              </View>
            </GlassCard>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <View style={{ paddingHorizontal: spacing.xs }}>
              <View style={{ flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm }}>
                <SkeletonLoader height={220} width="48%" radius={radius.lg} />
                <SkeletonLoader height={220} width="48%" radius={radius.lg} />
              </View>
              <View style={{ flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm }}>
                <SkeletonLoader height={220} width="48%" radius={radius.lg} />
                <SkeletonLoader height={220} width="48%" radius={radius.lg} />
              </View>
            </View>
          ) : (
            <View style={{ padding: spacing.xxl, alignItems: 'center' }}>
              <Ionicons name="sparkles-outline" size={42} color={palette.textFaint} />
              <Text style={[typography.h3, { color: palette.text, marginTop: spacing.md }]}>No one yet</Text>
              <Text style={[typography.caption, { color: palette.textMuted, marginTop: 4 }]}>
                Check back soon or explore another interest
              </Text>
            </View>
          )
        }
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.primary} />}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  tile: {
    overflow: 'hidden',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  tileFooter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 10,
  },
  verified: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topPick: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
});
