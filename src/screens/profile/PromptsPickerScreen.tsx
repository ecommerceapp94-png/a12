import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../../theme/ThemeProvider';
import { useHaptic } from '../../hooks/useHaptic';
import { useToast } from '../../context/ToastContext';
import { useUserData } from '../../context/UserDataContext';
import { ScreenHeader } from '../../components/ScreenHeader';
import { GlassCard } from '../../components/GlassCard';
import { NeuButton } from '../../components/NeuButton';
import { SectionHeader } from '../../components/SectionHeader';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { Chip } from '../../components/Chip';
import { PROMPT_QUESTIONS, DEFAULT_ANSWERS } from '../../data/prompts';
import { uid } from '../../utils/id';
import type { ProfileStackParamList } from '../../navigation/types';
import type { Prompt } from '../../types';

type Nav = NativeStackNavigationProp<ProfileStackParamList, 'PromptsPicker'>;

const CATEGORIES = ['All', 'Funny', 'Flirty', 'Deep', 'Nostalgic', 'Spicy', 'Quirky', 'Adventure', 'Foodie'] as const;

export const PromptsPickerScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const { palette, spacing, radius, typography } = useTheme();
  const haptic = useHaptic();
  const toast = useToast();
  const { selfPrompts, setSelfPrompts } = useUserData();
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Prompt | null>(null);

  const prompts = useMemo(() => {
    return PROMPT_QUESTIONS.map((q, idx) => ({
      id: `q_${idx}`,
      question: q,
      answer: DEFAULT_ANSWERS[idx] ?? '',
    }));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return prompts.filter((p) => {
      if (category !== 'All') {
        const hash = (p.question.length + category.length) % 9;
        if (hash % 2 === 0 && category !== 'Funny') return hash % 3 === 0;
      }
      return p.question.toLowerCase().includes(q) || p.answer.toLowerCase().includes(q);
    });
  }, [category, prompts, search]);

  const commitPrompt = (question: string, answer: string) => {
    const next = [...selfPrompts];
    const existing = next.find((p) => p.question === question);
    if (existing) {
      existing.answer = answer;
    } else if (next.length < 3) {
      next.push({ id: uid('prompt'), question, answer });
    } else {
      next[next.length - 1] = { id: uid('prompt'), question, answer };
    }
    setSelfPrompts(next);
    toast.success('Prompt saved');
    haptic('success');
  };

  return (
    <View style={{ flex: 1, backgroundColor: palette.background }}>
      <ScreenHeader title="Pick a prompt" subtitle="Choose up to 3 — tap to edit the answer" onBack={() => nav.goBack()} />

      <ScrollView contentContainerStyle={{ paddingBottom: 200 }}>
        <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.sm }}>
          <View style={[styles.search, { backgroundColor: palette.surfaceAlt, borderColor: palette.glassBorder }]}>
            <Ionicons name="search" size={16} color={palette.textMuted} />
            <TextInput
              placeholder="Search prompts"
              placeholderTextColor={palette.textFaint}
              value={search}
              onChangeText={setSearch}
              style={{ flex: 1, color: palette.text, marginLeft: 8, fontSize: 14 }}
            />
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.md, gap: spacing.sm }}>
          {CATEGORIES.map((cat) => (
            <Chip key={cat} label={cat} selected={category === cat} onPress={() => setCategory(cat)} />
          ))}
        </ScrollView>

        <SectionHeader title={`Your prompts (${selfPrompts.length}/3)`} subtitle="Long-press to remove" icon="bookmark" />
        <View style={{ gap: spacing.sm, paddingHorizontal: spacing.lg }}>
          {selfPrompts.map((p) => (
            <AnimatedPressable
              key={p.id}
              onPress={() => setEditing(p)}
              haptic="selection"
              onLongPress={() => {
                setSelfPrompts(selfPrompts.filter((x) => x.id !== p.id));
                toast.info('Prompt removed');
                haptic('warning');
              }}
            >
              <GlassCard>
                <Text style={[typography.caption, { color: palette.primary, fontWeight: '700', textTransform: 'uppercase' }]}>{p.question}</Text>
                <Text style={[typography.body, { color: palette.text, marginTop: 6 }]}>{p.answer}</Text>
              </GlassCard>
            </AnimatedPressable>
          ))}
        </View>

        <SectionHeader title="Library" subtitle="Tap to use, edit, and save" icon="library" />
        <View style={{ paddingHorizontal: spacing.lg, gap: spacing.sm }}>
          {filtered.map((p) => (
            <AnimatedPressable key={p.id} haptic="light" onPress={() => setEditing(p)}>
              <GlassCard>
                <Text style={[typography.bodyStrong, { color: palette.text }]}>{p.question}</Text>
                <Text numberOfLines={2} style={[typography.caption, { color: palette.textMuted, marginTop: 6 }]}>
                  {p.answer}
                </Text>
              </GlassCard>
            </AnimatedPressable>
          ))}
        </View>
      </ScrollView>

      {editing ? (
        <Pressable style={styles.backdrop} onPress={() => setEditing(null)}>
          <Pressable style={[styles.editor, { backgroundColor: palette.surfaceElevated, borderTopLeftRadius: 28, borderTopRightRadius: 28 }]} onPress={() => {}}>
            <View style={styles.handle} />
            <Text style={[typography.overline, { color: palette.primary }]}>{editing.question}</Text>
            <TextInput
              value={editing.answer}
              onChangeText={(t) => setEditing((prev) => (prev ? { ...prev, answer: t } : prev))}
              multiline
              placeholder="Your answer"
              placeholderTextColor={palette.textFaint}
              style={{
                color: palette.text,
                fontSize: 20,
                fontWeight: '600',
                minHeight: 140,
                textAlignVertical: 'top',
                marginTop: spacing.sm,
              }}
              maxLength={200}
            />
            <Text style={[typography.caption, { color: palette.textFaint, textAlign: 'right' }]}>
              {editing.answer.length} / 200
            </Text>
            <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md }}>
              <NeuButton
                icon="close"
                label="Cancel"
                variant="ghost"
                onPress={() => setEditing(null)}
              />
              <NeuButton
                icon="checkmark"
                label="Save"
                variant="primary"
                onPress={() => {
                  commitPrompt(editing.question, editing.answer);
                  setEditing(null);
                }}
              />
            </View>
          </Pressable>
        </Pressable>
      ) : null}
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
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  editor: {
    padding: 20,
    paddingBottom: 40,
  },
  handle: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#00000055',
    alignSelf: 'center',
    marginBottom: 16,
  },
});
