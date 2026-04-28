import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  Pressable,
  Platform,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeProvider';
import { useHaptic } from '../hooks/useHaptic';
import { uid } from '../utils/id';
import type { AIAssistantMessage } from '../types';

interface AIAssistantContextValue {
  open: () => void;
  close: () => void;
  ask: (prompt: string) => void;
  visible: boolean;
  messages: AIAssistantMessage[];
}

const AIAssistantContext = createContext<AIAssistantContextValue | null>(null);

const SUGGESTIONS = [
  'Write a flirty opener based on my matches bio',
  'Suggest 3 date ideas under ₹1500',
  'Rewrite my bio to sound more witty',
  'Pick my best photo for the main slot',
  'What should I say when she asks about my ex?',
  'Give me a cute pickup line with a dog theme',
  'Plan a weekend trip for 2 to Goa',
  'Draft a polite but bold first message',
];

const MOCK_RESPONSES: string[] = [
  `Here are three openers tuned to their profile vibe:\n1. "Okay, your dog has main-character energy — what's his Insta handle?"\n2. "I owe you a coffee if you can name one song on your playlist I won't already know."\n3. "Hot take: Goa or Himachal? Whichever you pick, we're going next weekend."`,
  `Try this 3-stop evening:\n• 6:30pm — rooftop sundowner at Cafe Mela (₹500/pp)\n• 8:00pm — comedy open mic at The Habitat (₹300/pp)\n• 10:00pm — midnight gelato walk at Bandra Promenade (₹150/pp)\nTotal vibe: low-pressure, high-story.`,
  `New bio draft (118 chars):\n"Recovering corporate wrist-watch collector. Will bring you coffee before your alarm. Ask me about weird historical feuds."`,
  `Slot 1 should be the hiking photo — smile is natural, no sunglasses, good rule-of-thirds. Keep the gym mirror shot for slot 4 at earliest.`,
  `Keep it light: "Ancient history, genuinely. Much more curious about who you're bringing to trivia night."`,
  `"Hey, just a quick warning — my golden retriever will try to propose to you first. I've accepted my second-place status."`,
  `Day 1: Beach hop (Ashwem → Mandrem), sunset at Chapora Fort.\nDay 2: South Goa — spice plantation tour + Palolem kayaking.\nBudget: ₹18,000 for two, excluding travel.`,
  `"Your bookshelf says 'Atomic Habits' but your profile says 'controlled chaos'. I'm intrigued — which one's winning this week?"`,
];

function pickMockResponse(prompt: string): string {
  const index = Math.abs(prompt.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)) % MOCK_RESPONSES.length;
  return MOCK_RESPONSES[index] ?? MOCK_RESPONSES[0]!;
}

export const AIAssistantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { palette, spacing, radius, typography, resolved } = useTheme();
  const haptic = useHaptic();
  const sheetRef = useRef<BottomSheet>(null);
  const [visible, setVisible] = useState(false);
  const [messages, setMessages] = useState<AIAssistantMessage[]>([
    {
      id: uid('ai'),
      role: 'assistant',
      text: "Hey ✨ I'm Nova — your flirty wingmate. Need a bio, opener, or date plan?",
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const pulse = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(withTiming(1, { duration: 1600 }), -1, true);
  }, [pulse]);

  const open = useCallback(() => {
    haptic('soft');
    sheetRef.current?.expand();
    setVisible(true);
  }, [haptic]);

  const close = useCallback(() => {
    sheetRef.current?.close();
    setVisible(false);
  }, []);

  const ask = useCallback(
    (prompt: string) => {
      if (!prompt.trim()) return;
      const now = Date.now();
      const userMessage: AIAssistantMessage = {
        id: uid('ai'),
        role: 'user',
        text: prompt.trim(),
        timestamp: now,
      };
      setMessages((prev) => [...prev, userMessage]);
      setInput('');
      setTyping(true);
      setTimeout(() => {
        const aiMessage: AIAssistantMessage = {
          id: uid('ai'),
          role: 'assistant',
          text: pickMockResponse(prompt),
          timestamp: Date.now(),
        };
        setMessages((prev) => [...prev, aiMessage]);
        setTyping(false);
      }, 900 + Math.floor(Math.random() * 800));
    },
    [],
  );

  const value = useMemo<AIAssistantContextValue>(
    () => ({ open, close, ask, visible, messages }),
    [open, close, ask, visible, messages],
  );

  const snapPoints = useMemo(() => ['68%', '92%'], []);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: interpolate(pulse.value, [0, 1], [0.4, 1], Extrapolation.CLAMP),
    transform: [{ scale: interpolate(pulse.value, [0, 1], [0.96, 1.08]) }],
  }));

  return (
    <AIAssistantContext.Provider value={value}>
      {children}
      <BottomSheet
        ref={sheetRef}
        index={-1}
        snapPoints={snapPoints}
        enablePanDownToClose
        backgroundStyle={{ backgroundColor: palette.surfaceElevated, borderTopLeftRadius: 28, borderTopRightRadius: 28 }}
        handleIndicatorStyle={{ backgroundColor: palette.textFaint }}
        onClose={() => setVisible(false)}
        backdropComponent={(p) => (
          <BottomSheetBackdrop {...p} appearsOnIndex={0} disappearsOnIndex={-1} opacity={0.55} pressBehavior="close" />
        )}
      >
        <LinearGradient
          colors={[palette.gradientPremium[0], palette.gradientPremium[1]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ paddingTop: spacing.md, paddingBottom: spacing.lg, paddingHorizontal: spacing.xl }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Animated.View
              style={[
                {
                  width: 48,
                  height: 48,
                  borderRadius: 24,
                  backgroundColor: '#ffffff88',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: spacing.md,
                  borderWidth: 2,
                  borderColor: '#ffffffaa',
                },
                pulseStyle,
              ]}
            >
              <Ionicons name="sparkles" size={24} color="#fff" />
            </Animated.View>
            <View style={{ flex: 1 }}>
              <Text style={[typography.h2, { color: '#fff' }]}>Nova</Text>
              <Text style={[typography.caption, { color: '#ffffffcc' }]}>Your premium AI wingmate</Text>
            </View>
            <Pressable onPress={close} hitSlop={10}>
              <Ionicons name="close" size={24} color="#fff" />
            </Pressable>
          </View>
        </LinearGradient>

        <FlatList
          data={messages}
          keyExtractor={(m) => m.id}
          style={{ flex: 1, backgroundColor: palette.background }}
          contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
          renderItem={({ item }) => {
            const isUser = item.role === 'user';
            return (
              <View style={{ alignItems: isUser ? 'flex-end' : 'flex-start' }}>
                <View
                  style={{
                    maxWidth: '86%',
                    padding: spacing.md,
                    borderRadius: radius.lg,
                    backgroundColor: isUser ? palette.primary : palette.surfaceAlt,
                    borderTopRightRadius: isUser ? 4 : radius.lg,
                    borderTopLeftRadius: isUser ? radius.lg : 4,
                  }}
                >
                  <Text style={[typography.body, { color: isUser ? '#fff' : palette.text }]}>
                    {item.text}
                  </Text>
                </View>
              </View>
            );
          }}
          ListFooterComponent={
            typing ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <ActivityIndicator color={palette.primary} />
                <Text style={[typography.caption, { color: palette.textMuted }]}>Nova is typing…</Text>
              </View>
            ) : null
          }
        />

        <View
          style={{
            paddingHorizontal: spacing.lg,
            paddingTop: spacing.sm,
            backgroundColor: palette.background,
          }}
        >
          <FlatList
            data={SUGGESTIONS}
            horizontal
            keyExtractor={(s) => s}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: spacing.sm, paddingVertical: spacing.sm }}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => {
                  haptic('selection');
                  ask(item);
                }}
                style={{
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.sm,
                  borderRadius: radius.pill,
                  backgroundColor: palette.surfaceAlt,
                  borderWidth: 1,
                  borderColor: palette.glassBorder,
                }}
              >
                <Text style={[typography.caption, { color: palette.textMuted }]}>{item}</Text>
              </Pressable>
            )}
          />
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            padding: spacing.lg,
            paddingTop: spacing.md,
            backgroundColor: palette.background,
            borderTopWidth: 1,
            borderTopColor: palette.glassBorder,
          }}
        >
          <BlurView
            intensity={Platform.OS === 'android' ? 40 : 50}
            tint={resolved}
            style={{
              flex: 1,
              borderRadius: radius.pill,
              overflow: 'hidden',
              borderWidth: 1,
              borderColor: palette.glassBorder,
            }}
          >
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Ask Nova anything…"
              placeholderTextColor={palette.textFaint}
              style={{
                paddingHorizontal: spacing.lg,
                paddingVertical: spacing.md,
                color: palette.text,
                fontSize: 15,
              }}
              onSubmitEditing={() => ask(input)}
              returnKeyType="send"
            />
          </BlurView>
          <Pressable
            onPress={() => ask(input)}
            style={{
              marginLeft: spacing.md,
              width: 48,
              height: 48,
              borderRadius: 24,
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
          >
            <LinearGradient
              colors={palette.gradientLove}
              style={StyleSheet.absoluteFill}
            />
            <Ionicons name="send" size={20} color="#fff" />
          </Pressable>
        </View>
      </BottomSheet>
    </AIAssistantContext.Provider>
  );
};

export function useAIAssistant(): AIAssistantContextValue {
  const ctx = useContext(AIAssistantContext);
  if (!ctx) throw new Error('useAIAssistant must be used within AIAssistantProvider');
  return ctx;
}
