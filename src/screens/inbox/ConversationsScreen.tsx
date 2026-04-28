import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  TextInput,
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
import { Chip } from '../../components/Chip';
import { SkeletonLoader } from '../../components/SkeletonLoader';
import { EmptyState } from '../../components/EmptyState';
import { PROFILES } from '../../data/profiles';
import { formatTimeAgo, truncate } from '../../utils/formatters';
import type { InboxStackParamList } from '../../navigation/types';

type Nav = NativeStackNavigationProp<InboxStackParamList, 'Conversations'>;

type Bucket = 'messages' | 'likes' | 'intros';

export const ConversationsScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const { palette, spacing, radius, typography } = useTheme();
  const haptic = useHaptic();
  const toast = useToast();
  const { conversations } = useUserData();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [bucket, setBucket] = useState<Bucket>('messages');
  const [query, setQuery] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 650);
    return () => clearTimeout(t);
  }, []);

  const messages = useMemo(() => {
    return PROFILES.slice(0, 30).map((p, idx) => {
      const chatId = `chat_${p.id}`;
      const thread = conversations[chatId] ?? [];
      const last = thread[thread.length - 1];
      const preview = last?.text ?? (last?.voiceUri ? '🎤 Voice note' : last?.imageUri ? '📷 Photo' : last?.gifUri ? '✨ GIF' : 'Say hi!');
      return {
        profile: p,
        chatId,
        preview,
        ts: last?.timestamp ?? Date.now() - idx * 1000 * 60 * 30,
        unread: idx % 3 === 0,
        pinned: idx === 0 || idx === 4,
      };
    });
  }, [conversations]);

  const likes = useMemo(() => PROFILES.slice(30, 60), []);
  const intros = useMemo(() => PROFILES.slice(60, 90), []);

  const filteredMessages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter(({ profile, preview }) =>
      profile.name.toLowerCase().includes(q) || preview.toLowerCase().includes(q),
    );
  }, [messages, query]);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      toast.info('Inbox refreshed', 'Caught up to the minute');
    }, 700);
  };

  return (
    <View style={{ flex: 1, backgroundColor: palette.background }}>
      <ScreenHeader
        title="Inbox"
        subtitle={`${messages.filter((m) => m.unread).length} unread threads`}
        rightIcon="create"
        onRightPress={() => toast.info('Compose', 'Start a new conversation')}
      />

      <ScrollView
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.primary} />}
      >
        <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.sm }}>
          <View style={[styles.search, { backgroundColor: palette.surfaceAlt, borderColor: palette.glassBorder }]}>
            <Ionicons name="search" size={18} color={palette.textMuted} />
            <TextInput
              placeholder="Search conversations, names, snippets"
              placeholderTextColor={palette.textFaint}
              value={query}
              onChangeText={setQuery}
              style={{ flex: 1, color: palette.text, fontSize: 14, marginLeft: 8 }}
            />
            {query ? (
              <Pressable onPress={() => setQuery('')}>
                <Ionicons name="close-circle" size={18} color={palette.textMuted} />
              </Pressable>
            ) : null}
          </View>
        </View>

        <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.md }}>
          <View style={styles.tabRow}>
            {(['messages', 'likes', 'intros'] as Bucket[]).map((b) => (
              <Pressable
                key={b}
                onPress={() => {
                  haptic('selection');
                  setBucket(b);
                }}
                style={[styles.tab, bucket === b && { backgroundColor: palette.primary }]}
              >
                <Text style={[typography.caption, { color: bucket === b ? '#fff' : palette.textMuted, fontWeight: '700' }]}>
                  {b === 'messages' ? `Messages · ${messages.length}` : b === 'likes' ? `Likes · ${likes.length}` : `Intros · ${intros.length}`}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {bucket === 'messages' ? (
          <View style={{ paddingBottom: 200 }}>
            {loading ? (
              <View style={{ padding: spacing.lg }}>
                {Array.from({ length: 7 }).map((_, i) => (
                  <View key={i} style={{ flexDirection: 'row', marginBottom: spacing.md }}>
                    <SkeletonLoader width={52} height={52} radius={26} />
                    <View style={{ flex: 1, marginLeft: spacing.md }}>
                      <SkeletonLoader width="60%" height={14} />
                      <View style={{ height: 8 }} />
                      <SkeletonLoader width="80%" height={12} />
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <FlatList
                data={filteredMessages}
                scrollEnabled={false}
                keyExtractor={(item) => item.chatId}
                ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: palette.glassBorder, marginLeft: 72 }} />}
                renderItem={({ item }) => (
                  <AnimatedPressable
                    haptic="light"
                    onPress={() => nav.navigate('FullChat', { profileId: item.profile.id })}
                  >
                    <View style={[styles.row, { paddingHorizontal: spacing.lg, paddingVertical: spacing.md }]}>
                      <Pressable onPress={() => nav.navigate('QuickProfile', { profileId: item.profile.id })}>
                        <Avatar uri={item.profile.photos[0]?.uri} size={52} name={item.profile.name} online={Math.random() > 0.55} />
                      </Pressable>
                      <View style={{ flex: 1, marginLeft: spacing.md }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                          <Text style={[typography.bodyStrong, { color: palette.text }]}>
                            {item.profile.name.split(' ')[0]}
                          </Text>
                          {item.pinned ? <Ionicons name="pin" size={12} color={palette.textMuted} style={{ marginLeft: 4 }} /> : null}
                          <Text style={[typography.caption, { color: palette.textFaint, marginLeft: 'auto' }]}>
                            {formatTimeAgo(item.ts)}
                          </Text>
                        </View>
                        <Text numberOfLines={1} style={[typography.body, { color: item.unread ? palette.text : palette.textMuted, marginTop: 2 }]}>
                          {truncate(item.preview, 70)}
                        </Text>
                      </View>
                      {item.unread ? (
                        <View style={[styles.unread, { backgroundColor: palette.primary }]}>
                          <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>{(item.profile.name.length % 7) + 1}</Text>
                        </View>
                      ) : null}
                    </View>
                  </AnimatedPressable>
                )}
                ListEmptyComponent={<EmptyState icon="search" title="No matches" description="Try a different search term" />}
              />
            )}
          </View>
        ) : bucket === 'likes' ? (
          <View style={{ padding: spacing.lg }}>
            <GlassCard>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <LinearGradient colors={palette.gradientPremium} style={{ width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="heart" size={22} color="#fff" />
                </LinearGradient>
                <View style={{ flex: 1, marginLeft: spacing.md }}>
                  <Text style={[typography.h3, { color: palette.text }]}>{likes.length} people liked you</Text>
                  <Text style={[typography.caption, { color: palette.textMuted, marginTop: 2 }]}>
                    Tap a profile to say hi instantly.
                  </Text>
                </View>
              </View>
            </GlassCard>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.md, gap: spacing.sm }}>
              {likes.map((l) => (
                <AnimatedPressable
                  key={l.id}
                  onPress={() => nav.navigate('QuickProfile', { profileId: l.id })}
                  haptic="light"
                  style={{ width: '48%' }}
                >
                  <View style={[styles.likeCard, { borderRadius: radius.lg, backgroundColor: palette.surface, borderColor: palette.glassBorder }]}>
                    <Avatar uri={l.photos[0]?.uri} name={l.name} size={72} ring />
                    <Text style={[typography.bodyStrong, { color: palette.text, marginTop: 8 }]}>
                      {l.name.split(' ')[0]}, {l.age}
                    </Text>
                    <Text style={[typography.caption, { color: palette.textMuted, marginTop: 2 }]}>{l.city}</Text>
                  </View>
                </AnimatedPressable>
              ))}
            </View>
          </View>
        ) : (
          <View style={{ padding: spacing.lg }}>
            {intros.map((p, idx) => (
              <AnimatedPressable
                key={p.id}
                onPress={() => nav.navigate('FullChat', { profileId: p.id })}
                haptic="selection"
                style={{ marginBottom: spacing.sm }}
              >
                <GlassCard>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Avatar uri={p.photos[0]?.uri} name={p.name} size={46} />
                    <View style={{ flex: 1, marginLeft: spacing.md }}>
                      <Text style={[typography.bodyStrong, { color: palette.text }]}>
                        {p.name.split(' ')[0]} sent you an intro
                      </Text>
                      <Text numberOfLines={2} style={[typography.caption, { color: palette.textMuted, marginTop: 2 }]}>
                        “{['Love your bookshelf.', 'Also a matcha person.', 'That dog though!', 'Goa trip in Feb — free?', 'Tell me everything about your job.'][idx % 5]}”
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={palette.textMuted} />
                  </View>
                </GlassCard>
              </AnimatedPressable>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  tabRow: {
    flexDirection: 'row',
    gap: 8,
  },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'transparent',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  unread: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    marginLeft: 8,
  },
  likeCard: {
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
});
