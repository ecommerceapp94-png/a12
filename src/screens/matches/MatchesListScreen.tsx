import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../../theme/ThemeProvider';
import { useHaptic } from '../../hooks/useHaptic';
import { useUserData } from '../../context/UserDataContext';
import { useToast } from '../../context/ToastContext';
import { ScreenHeader } from '../../components/ScreenHeader';
import { GlassCard } from '../../components/GlassCard';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { Avatar } from '../../components/Avatar';
import { SkeletonLoader } from '../../components/SkeletonLoader';
import { Chip } from '../../components/Chip';
import { PROFILES } from '../../data/profiles';
import { formatTimeAgo, truncate } from '../../utils/formatters';
import type { MatchesStackParamList } from '../../navigation/types';

type Nav = NativeStackNavigationProp<MatchesStackParamList, 'MatchesList'>;

export const MatchesListScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const { palette, spacing, radius, typography } = useTheme();
  const haptic = useHaptic();
  const toast = useToast();
  const { likes, superlikes, conversations } = useUserData();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'new' | 'unread' | 'super'>('all');

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(t);
  }, []);

  const newMatches = useMemo(() => PROFILES.slice(0, 12), []);
  const matchesWithMessages = useMemo(() => {
    return PROFILES.slice(0, 40).map((p, idx) => {
      const chatId = `chat_${p.id}`;
      const thread = conversations[chatId] ?? [];
      const last = thread[thread.length - 1];
      const hasUnread = idx % 4 === 0;
      return {
        profile: p,
        chatId,
        lastMessagePreview: last?.text ?? (last?.voiceUri ? '🎤 Voice note' : last?.imageUri ? '📷 Photo' : last?.gifUri ? '✨ GIF' : 'Say hi!'),
        lastMessageAt: last?.timestamp ?? Date.now() - idx * 1000 * 60 * 45,
        unread: hasUnread,
        isSuper: superlikes.includes(p.id) || idx % 9 === 0,
        isNew: likes.includes(p.id) && idx < 6,
      };
    });
  }, [conversations, likes, superlikes]);

  const filtered = useMemo(() => {
    if (filter === 'new') return matchesWithMessages.filter((m) => m.isNew);
    if (filter === 'unread') return matchesWithMessages.filter((m) => m.unread);
    if (filter === 'super') return matchesWithMessages.filter((m) => m.isSuper);
    return matchesWithMessages;
  }, [filter, matchesWithMessages]);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      haptic('success');
      toast.success('Matches updated');
    }, 900);
  };

  return (
    <View style={{ flex: 1, backgroundColor: palette.background }}>
      <ScreenHeader
        title="Matches"
        subtitle={`${matchesWithMessages.length} active chats`}
        rightIcon="options"
        onRightPress={() => toast.info('Match filters coming soon')}
      />
      <FlatList
        data={loading ? [] : filtered}
        keyExtractor={(item) => item.chatId}
        contentContainerStyle={{ paddingBottom: 200 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.primary} />}
        ListHeaderComponent={
          <View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.md, gap: spacing.sm }}
            >
              <Chip label="All" onPress={() => setFilter('all')} selected={filter === 'all'} />
              <Chip label="New matches" icon="sparkles" onPress={() => setFilter('new')} selected={filter === 'new'} />
              <Chip label="Unread" icon="mail-unread" onPress={() => setFilter('unread')} selected={filter === 'unread'} />
              <Chip label="Super likes" icon="star" onPress={() => setFilter('super')} selected={filter === 'super'} />
            </ScrollView>

            {!loading ? (
              <View>
                <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.sm }}>
                  <Text style={[typography.overline, { color: palette.textMuted }]}>New Matches</Text>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.md, gap: spacing.md }}
                >
                  <Pressable
                    onPress={() => {
                      haptic('medium');
                      toast.info('73 people liked you', 'Upgrade to see everyone');
                    }}
                    style={{ alignItems: 'center' }}
                  >
                    <LinearGradient
                      colors={palette.gradientPremium}
                      style={{
                        width: 64,
                        height: 64,
                        borderRadius: 32,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Ionicons name="heart" size={28} color="#fff" />
                      <View style={styles.countBadge}>
                        <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>73</Text>
                      </View>
                    </LinearGradient>
                    <Text style={[typography.caption, { color: palette.text, marginTop: 6, width: 70, textAlign: 'center' }]}>
                      Likes
                    </Text>
                  </Pressable>

                  {newMatches.map((p) => (
                    <AnimatedPressable
                      key={p.id}
                      haptic="light"
                      onPress={() => nav.navigate('Chat', { profileId: p.id })}
                      style={{ alignItems: 'center' }}
                    >
                      <Avatar uri={p.photos[0]?.uri} size={64} name={p.name} ring online />
                      <Text numberOfLines={1} style={[typography.caption, { color: palette.text, marginTop: 6, width: 70, textAlign: 'center' }]}>
                        {p.name.split(' ')[0]}
                      </Text>
                    </AnimatedPressable>
                  ))}
                </ScrollView>
              </View>
            ) : null}

            <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.md }}>
              <Text style={[typography.overline, { color: palette.textMuted }]}>Messages</Text>
            </View>
          </View>
        }
        ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: palette.glassBorder, marginLeft: 80 }} />}
        renderItem={({ item }) => (
          <AnimatedPressable
            onPress={() => nav.navigate('Chat', { profileId: item.profile.id })}
            haptic="light"
          >
            <View style={[styles.row, { paddingHorizontal: spacing.lg, paddingVertical: spacing.md }]}>
              <Pressable
                onPress={() => {
                  haptic('selection');
                  nav.navigate('MatchProfile', { profileId: item.profile.id });
                }}
              >
                <Avatar uri={item.profile.photos[0]?.uri} size={56} name={item.profile.name} online={Math.random() > 0.5} ring={item.isSuper} />
              </Pressable>
              <View style={{ flex: 1, marginLeft: spacing.md }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={[typography.bodyStrong, { color: palette.text }]}>
                    {item.profile.name.split(' ')[0]}, {item.profile.age}
                  </Text>
                  {item.profile.verified ? (
                    <Ionicons name="shield-checkmark" size={14} color={palette.info} style={{ marginLeft: 4 }} />
                  ) : null}
                  {item.isSuper ? (
                    <Ionicons name="star" size={14} color={palette.superlike} style={{ marginLeft: 4 }} />
                  ) : null}
                  <Text style={[typography.caption, { color: palette.textMuted, marginLeft: 'auto' }]}>
                    {formatTimeAgo(item.lastMessageAt)}
                  </Text>
                </View>
                <Text numberOfLines={1} style={[typography.body, { color: item.unread ? palette.text : palette.textMuted, marginTop: 2 }]}>
                  {truncate(item.lastMessagePreview, 64)}
                </Text>
              </View>
              {item.unread ? (
                <View style={[styles.unreadDot, { backgroundColor: palette.primary }]} />
              ) : null}
            </View>
          </AnimatedPressable>
        )}
        ListEmptyComponent={
          loading ? (
            <View style={{ padding: spacing.lg }}>
              {Array.from({ length: 6 }).map((_, i) => (
                <View key={i} style={{ flexDirection: 'row', marginBottom: spacing.md }}>
                  <SkeletonLoader width={56} height={56} radius={28} />
                  <View style={{ flex: 1, marginLeft: spacing.md }}>
                    <SkeletonLoader width="60%" height={14} />
                    <View style={{ height: 8 }} />
                    <SkeletonLoader width="85%" height={12} />
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <View style={{ padding: spacing.xxl, alignItems: 'center' }}>
              <Ionicons name="heart-outline" size={42} color={palette.textFaint} />
              <Text style={[typography.h3, { color: palette.text, marginTop: spacing.md }]}>No matches yet</Text>
              <Text style={[typography.caption, { color: palette.textMuted, marginTop: 4, textAlign: 'center' }]}>
                Swipe in Discover — your first match is closer than you think.
              </Text>
            </View>
          )
        }
        ListFooterComponent={
          !loading && filtered.length ? (
            <View style={{ padding: spacing.lg, paddingTop: spacing.xxl }}>
              <GlassCard>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <LinearGradient colors={palette.gradientC} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name="videocam" size={22} color="#fff" />
                  </LinearGradient>
                  <View style={{ flex: 1, marginLeft: spacing.md }}>
                    <Text style={[typography.bodyStrong, { color: palette.text }]}>Try a video date</Text>
                    <Text style={[typography.caption, { color: palette.textMuted, marginTop: 4 }]}>
                      Skip the awkward first meet — jump on a 60-second video hello.
                    </Text>
                  </View>
                </View>
              </GlassCard>
            </View>
          ) : null
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginLeft: 8,
  },
  countBadge: {
    position: 'absolute',
    bottom: -4,
    right: -6,
    backgroundColor: '#ff5a7e',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
});
