import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Animated, {
  FadeInDown,
  FadeInRight,
  FadeInUp,
  SlideInRight,
} from 'react-native-reanimated';
import { useTheme } from '../../theme/ThemeProvider';
import { useHaptic } from '../../hooks/useHaptic';
import { useUserData } from '../../context/UserDataContext';
import { useToast } from '../../context/ToastContext';
import { Avatar } from '../../components/Avatar';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { GlassCard } from '../../components/GlassCard';
import { getProfileById, PROFILES } from '../../data/profiles';
import { seedConversation } from '../../data/conversations';
import { uid } from '../../utils/id';
import { formatDuration, formatTimeAgo } from '../../utils/formatters';
import type { MatchesStackParamList } from '../../navigation/types';
import type { ChatMessage } from '../../types';

type Nav = NativeStackNavigationProp<MatchesStackParamList, 'Chat'>;
type Route = RouteProp<MatchesStackParamList, 'Chat'>;

const SELF_ID = 'me';

export const ChatScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { palette, spacing, radius, typography, resolved } = useTheme();
  const haptic = useHaptic();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const { conversations, setConversationMessages, appendMessage, updateMessage } = useUserData();
  const profile = useMemo(() => getProfileById(route.params.profileId) ?? PROFILES[0]!, [route.params.profileId]);
  const chatId = `chat_${profile.id}`;
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const flat = useRef<FlatList<ChatMessage>>(null);

  useEffect(() => {
    if (!conversations[chatId] || conversations[chatId].length === 0) {
      setConversationMessages(chatId, seedConversation(profile, SELF_ID, profile.id.length * 13 + 7));
    }
  }, [chatId, conversations, profile, setConversationMessages]);

  const messages = conversations[chatId] ?? [];

  useEffect(() => {
    if (messages.length > 0) {
      requestAnimationFrame(() => flat.current?.scrollToEnd({ animated: true }));
    }
  }, [messages.length]);

  const sendText = useCallback(() => {
    const text = input.trim();
    if (!text) return;
    const id = uid('msg');
    const msg: ChatMessage = {
      id,
      chatId,
      senderId: SELF_ID,
      receiverId: profile.id,
      text,
      timestamp: Date.now(),
      status: 'sending',
    };
    appendMessage(msg);
    setInput('');
    haptic('light');
    setTyping(true);
    setTimeout(() => updateMessage(chatId, id, { status: 'sent' }), 400);
    setTimeout(() => updateMessage(chatId, id, { status: 'delivered' }), 900);
    setTimeout(() => updateMessage(chatId, id, { status: 'read' }), 1800);
    setTimeout(() => {
      setTyping(false);
      appendMessage({
        id: uid('msg'),
        chatId,
        senderId: profile.id,
        receiverId: SELF_ID,
        text: mockReply(text),
        timestamp: Date.now(),
        status: 'read',
      });
      haptic('success');
    }, 2400);
  }, [appendMessage, chatId, haptic, input, profile.id, updateMessage]);

  const sendEmoji = (emoji: string) => {
    appendMessage({
      id: uid('msg'),
      chatId,
      senderId: SELF_ID,
      receiverId: profile.id,
      text: emoji,
      timestamp: Date.now(),
      status: 'read',
    });
    haptic('success');
  };

  return (
    <View style={{ flex: 1, backgroundColor: palette.background }}>
      <BlurView intensity={Platform.OS === 'android' ? 35 : 50} tint={resolved} style={{ paddingTop: insets.top, borderBottomColor: palette.glassBorder, borderBottomWidth: StyleSheet.hairlineWidth }}>
        <View style={[styles.header, { paddingHorizontal: spacing.lg, paddingBottom: spacing.md }]}>
          <Pressable
            onPress={() => {
              haptic('light');
              nav.goBack();
            }}
            hitSlop={10}
          >
            <Ionicons name="chevron-back" size={24} color={palette.text} />
          </Pressable>
          <AnimatedPressable
            haptic="selection"
            onPress={() => nav.navigate('MatchProfile', { profileId: profile.id })}
            style={{ flex: 1, flexDirection: 'row', alignItems: 'center', marginLeft: spacing.md }}
          >
            <Avatar uri={profile.photos[0]?.uri} name={profile.name} size={40} online />
            <View style={{ marginLeft: spacing.md }}>
              <Text style={[typography.bodyStrong, { color: palette.text }]}>{profile.name.split(' ')[0]}</Text>
              <Text style={[typography.caption, { color: typing ? palette.primary : palette.textMuted }]}>
                {typing ? 'typing…' : profile.lastActive}
              </Text>
            </View>
          </AnimatedPressable>
          <Pressable
            onPress={() => {
              haptic('medium');
              nav.navigate('VideoCall', { profileId: profile.id });
            }}
            style={{ padding: 6 }}
          >
            <Ionicons name="videocam" size={22} color={palette.primary} />
          </Pressable>
          <Pressable
            onPress={() => {
              haptic('selection');
              toast.info('Voice call simulated');
            }}
            style={{ padding: 6, marginLeft: 4 }}
          >
            <Ionicons name="call" size={22} color={palette.primary} />
          </Pressable>
        </View>
      </BlurView>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <FlatList
          ref={flat}
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ padding: spacing.lg, paddingBottom: 150 }}
          renderItem={({ item, index }) => {
            const isMe = item.senderId === SELF_ID;
            const showAvatar = !isMe && (index === messages.length - 1 || messages[index + 1]?.senderId !== item.senderId);
            return (
              <Animated.View entering={(isMe ? SlideInRight : FadeInRight).duration(220)} style={[styles.bubbleRow, { justifyContent: isMe ? 'flex-end' : 'flex-start', marginVertical: 4 }]}>
                {!isMe && showAvatar ? (
                  <Pressable onPress={() => nav.navigate('MatchProfile', { profileId: profile.id })}>
                    <Avatar uri={profile.photos[0]?.uri} name={profile.name} size={28} />
                  </Pressable>
                ) : !isMe ? (
                  <View style={{ width: 28 }} />
                ) : null}
                <AnimatedPressable
                  haptic="selection"
                  onLongPress={() => toast.info('Message options', 'Reply · React · Copy · Delete')}
                  scaleTo={0.98}
                  style={{ maxWidth: '78%', marginLeft: isMe ? 0 : 6 }}
                >
                  {item.gifUri ? (
                    <Image source={{ uri: item.gifUri }} style={{ width: 180, height: 140, borderRadius: 16 }} />
                  ) : item.imageUri ? (
                    <Image source={{ uri: item.imageUri }} style={{ width: 200, height: 160, borderRadius: 16 }} />
                  ) : item.voiceUri ? (
                    <Pressable
                      onPress={() => nav.navigate('VoicePlayback', { profileId: profile.id, messageId: item.id })}
                      style={[
                        styles.bubble,
                        {
                          backgroundColor: isMe ? palette.primary : palette.surfaceAlt,
                          borderColor: palette.glassBorder,
                          borderTopRightRadius: isMe ? 4 : radius.lg,
                          borderTopLeftRadius: isMe ? radius.lg : 4,
                          flexDirection: 'row',
                          alignItems: 'center',
                        },
                      ]}
                    >
                      <Ionicons name="play" size={16} color={isMe ? '#fff' : palette.primary} />
                      <View style={{ flexDirection: 'row', marginLeft: 8, gap: 2 }}>
                        {Array.from({ length: 14 }).map((_, i) => (
                          <View
                            key={i}
                            style={{
                              width: 2,
                              height: 6 + Math.abs(Math.sin(i + item.id.length)) * 14,
                              backgroundColor: isMe ? '#ffffffcc' : palette.text,
                              borderRadius: 1,
                            }}
                          />
                        ))}
                      </View>
                      <Text style={[typography.caption, { color: isMe ? '#fff' : palette.textMuted, marginLeft: 8 }]}>
                        {formatDuration(item.voiceDurationSec ?? 5)}
                      </Text>
                    </Pressable>
                  ) : (
                    <View
                      style={[
                        styles.bubble,
                        {
                          backgroundColor: isMe ? palette.primary : palette.surfaceAlt,
                          borderTopRightRadius: isMe ? 4 : radius.lg,
                          borderTopLeftRadius: isMe ? radius.lg : 4,
                        },
                      ]}
                    >
                      <Text style={[typography.body, { color: isMe ? '#fff' : palette.text }]}>{item.text}</Text>
                    </View>
                  )}
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4, alignSelf: isMe ? 'flex-end' : 'flex-start' }}>
                    <Text style={[typography.caption, { color: palette.textFaint }]}>{formatTimeAgo(item.timestamp)}</Text>
                    {isMe ? <MessageStatus status={item.status} /> : null}
                  </View>
                </AnimatedPressable>
              </Animated.View>
            );
          }}
          ListHeaderComponent={
            <Animated.View entering={FadeInDown.duration(300)} style={{ alignItems: 'center', marginBottom: spacing.md }}>
              <Avatar uri={profile.photos[0]?.uri} name={profile.name} size={84} ring />
              <Text style={[typography.h3, { color: palette.text, marginTop: spacing.sm }]}>{profile.name}</Text>
              <Text style={[typography.caption, { color: palette.textMuted }]}>You matched a day ago</Text>
              <View style={{ flexDirection: 'row', marginTop: spacing.md, gap: spacing.sm }}>
                <GlassCard padding={10} radiusOverride={radius.pill}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="flame" size={14} color={palette.primary} />
                    <Text style={[typography.caption, { color: palette.text, marginLeft: 6 }]}>2 interests shared</Text>
                  </View>
                </GlassCard>
                <GlassCard padding={10} radiusOverride={radius.pill}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="location" size={14} color={palette.primary} />
                    <Text style={[typography.caption, { color: palette.text, marginLeft: 6 }]}>{profile.distanceMiles} miles away</Text>
                  </View>
                </GlassCard>
              </View>
            </Animated.View>
          }
          ListFooterComponent={
            typing ? (
              <Animated.View entering={FadeInUp.duration(200)} style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
                <Avatar uri={profile.photos[0]?.uri} name={profile.name} size={22} />
                <View style={{ marginLeft: 8, backgroundColor: palette.surfaceAlt, padding: 10, borderRadius: 12, flexDirection: 'row', gap: 4 }}>
                  {[0, 1, 2].map((i) => (
                    <View key={i} style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: palette.textMuted, opacity: 0.4 + i * 0.2 }} />
                  ))}
                </View>
              </Animated.View>
            ) : null
          }
        />

        <View style={{ paddingHorizontal: spacing.lg, paddingBottom: insets.bottom + 12 }}>
          <View style={{ flexDirection: 'row', marginBottom: spacing.sm, gap: 6 }}>
            {['🔥', '❤️', '😂', '😮', '👏', '🥰'].map((e) => (
              <AnimatedPressable key={e} onPress={() => sendEmoji(e)} haptic="selection">
                <View
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 6,
                    borderRadius: 999,
                    backgroundColor: palette.surfaceAlt,
                    borderWidth: 1,
                    borderColor: palette.glassBorder,
                  }}
                >
                  <Text style={{ fontSize: 16 }}>{e}</Text>
                </View>
              </AnimatedPressable>
            ))}
          </View>
          <View style={styles.inputRow}>
            <Pressable
              onPress={() => {
                haptic('selection');
                (nav.getParent() as any)?.navigate('Inbox', { screen: 'AttachmentPicker', params: { profileId: profile.id } });
              }}
              style={[styles.attach, { borderColor: palette.glassBorder }]}
            >
              <Ionicons name="add" size={22} color={palette.primary} />
            </Pressable>
            <View style={[styles.inputWrap, { backgroundColor: palette.surfaceAlt, borderColor: palette.glassBorder }]}>
              <TextInput
                value={input}
                onChangeText={setInput}
                placeholder={`Message ${profile.name.split(' ')[0]}…`}
                placeholderTextColor={palette.textFaint}
                style={{ paddingHorizontal: 14, paddingVertical: 10, color: palette.text, fontSize: 15, flex: 1 }}
                onSubmitEditing={sendText}
                returnKeyType="send"
              />
            </View>
            <AnimatedPressable haptic="medium" onPress={sendText} style={{ marginLeft: 8 }}>
              <LinearGradient colors={palette.gradientLove} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="send" size={20} color="#fff" />
              </LinearGradient>
            </AnimatedPressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

const MessageStatus: React.FC<{ status: ChatMessage['status'] }> = ({ status }) => {
  const { palette } = useTheme();
  const icon =
    status === 'sending'
      ? 'time-outline'
      : status === 'sent'
      ? 'checkmark'
      : status === 'delivered'
      ? 'checkmark-done'
      : 'checkmark-done';
  const color = status === 'read' ? palette.superlike : palette.textFaint;
  return <Ionicons name={icon as any} size={13} color={color} style={{ marginLeft: 6 }} />;
};

function mockReply(text: string): string {
  const t = text.toLowerCase();
  if (t.includes('?')) return 'That’s a great question 😄 you first';
  if (t.includes('food') || t.includes('dinner')) return 'Only if you promise to order dessert without asking';
  if (t.includes('weekend') || t.includes('plans')) return 'No plans yet — dangerously open calendar';
  if (t.length < 8) return 'okay 👀 give me more';
  return 'Okay this is the best thing I’ve read today';
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
  },
  bubble: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
  },
  bubbleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputWrap: {
    flex: 1,
    borderRadius: 999,
    borderWidth: 1,
  },
  attach: {
    width: 42,
    height: 42,
    borderRadius: 21,
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});
