import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../../theme/ThemeProvider';
import { useHaptic } from '../../hooks/useHaptic';
import { useUserData } from '../../context/UserDataContext';
import { useToast } from '../../context/ToastContext';
import { ScreenHeader } from '../../components/ScreenHeader';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { ALL_INTERESTS } from '../../data/interests';
import type { InterestCategory } from '../../types';
import type { ProfileStackParamList } from '../../navigation/types';

type Nav = NativeStackNavigationProp<ProfileStackParamList, 'InterestsPicker'>;

const MAX_INTERESTS = 20;

export const InterestsPickerScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const { palette, spacing, radius, typography } = useTheme();
  const haptic = useHaptic();
  const toast = useToast();
  const { selfInterests, setSelfInterests } = useUserData();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<InterestCategory | 'all'>('all');

  const categories: Array<InterestCategory | 'all'> = useMemo(() => {
    const set = new Set<InterestCategory>();
    ALL_INTERESTS.forEach((i) => set.add(i.category));
    return ['all', ...Array.from(set)];
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_INTERESTS.filter((i) => {
      if (category !== 'all' && i.category !== category) return false;
      if (!q) return true;
      return i.name.toLowerCase().includes(q);
    });
  }, [category, search]);

  const grouped = useMemo(() => {
    const buckets: Record<string, typeof ALL_INTERESTS> = {};
    filtered.forEach((i) => {
      if (!buckets[i.category]) buckets[i.category] = [];
      buckets[i.category]!.push(i);
    });
    return buckets;
  }, [filtered]);

  const toggle = (id: string) => {
    haptic('selection');
    if (selfInterests.includes(id)) {
      setSelfInterests(selfInterests.filter((x) => x !== id));
    } else if (selfInterests.length < MAX_INTERESTS) {
      setSelfInterests([...selfInterests, id]);
    } else {
      toast.error(`Max ${MAX_INTERESTS}`, 'Remove one to add another');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: palette.background }}>
      <ScreenHeader
        title="Interests"
        subtitle={`${selfInterests.length} / ${MAX_INTERESTS} selected`}
        onBack={() => nav.goBack()}
        rightIcon="checkmark"
        onRightPress={() => {
          toast.success('Saved');
          nav.goBack();
        }}
      />

      <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.sm }}>
        <View style={[styles.search, { backgroundColor: palette.surfaceAlt, borderColor: palette.glassBorder }]}>
          <Ionicons name="search" size={16} color={palette.textMuted} />
          <TextInput
            placeholder="Search over 130 interests"
            placeholderTextColor={palette.textFaint}
            value={search}
            onChangeText={setSearch}
            style={{ flex: 1, color: palette.text, marginLeft: 8, fontSize: 14 }}
          />
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.md, gap: spacing.xs }}
      >
        {categories.map((c) => (
          <Pressable
            key={c}
            onPress={() => {
              haptic('selection');
              setCategory(c);
            }}
            style={[
              styles.catPill,
              {
                backgroundColor: category === c ? palette.primary : palette.surfaceAlt,
                borderColor: palette.glassBorder,
              },
            ]}
          >
            <Text style={[typography.caption, { color: category === c ? '#fff' : palette.text, fontWeight: '700' }]}>
              {c === 'all' ? 'All' : c[0]?.toUpperCase() + c.slice(1)}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 200 }}>
        {Object.entries(grouped).map(([cat, list]) => (
          <View key={cat} style={{ marginBottom: spacing.lg }}>
            <Text style={[typography.overline, { color: palette.textMuted, marginBottom: spacing.sm }]}>
              {cat.toUpperCase()}
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {list.map((i) => {
                const selected = selfInterests.includes(i.id);
                return (
                  <AnimatedPressable
                    key={i.id}
                    haptic="selection"
                    onPress={() => toggle(i.id)}
                    scaleTo={0.94}
                  >
                    {selected ? (
                      <LinearGradient
                        colors={palette.gradientLove}
                        style={[styles.chip, { borderColor: palette.glassBorder }]}
                      >
                        <Text style={{ fontSize: 16 }}>{i.emoji}</Text>
                        <Text style={[typography.caption, { color: '#fff', fontWeight: '700', marginLeft: 6 }]}>
                          {i.name}
                        </Text>
                        <Ionicons name="checkmark" size={14} color="#fff" style={{ marginLeft: 4 }} />
                      </LinearGradient>
                    ) : (
                      <View
                        style={[
                          styles.chip,
                          {
                            backgroundColor: palette.surfaceAlt,
                            borderColor: palette.glassBorder,
                          },
                        ]}
                      >
                        <Text style={{ fontSize: 16 }}>{i.emoji}</Text>
                        <Text style={[typography.caption, { color: palette.text, marginLeft: 6 }]}>{i.name}</Text>
                      </View>
                    )}
                  </AnimatedPressable>
                );
              })}
            </View>
          </View>
        ))}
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
  catPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
});
