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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../../theme/ThemeProvider';
import { useHaptic } from '../../hooks/useHaptic';
import { useUserData } from '../../context/UserDataContext';
import { GlassCard } from '../../components/GlassCard';
import { NeuButton } from '../../components/NeuButton';
import { Chip } from '../../components/Chip';
import { SectionHeader } from '../../components/SectionHeader';
import { makeMe } from '../../data/profiles';
import { INTERESTS_BY_ID } from '../../data/interests';
import type { ProfileStackParamList } from '../../navigation/types';

type Nav = NativeStackNavigationProp<ProfileStackParamList, 'Preview'>;
const { width: W } = Dimensions.get('window');

export const PreviewScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const { palette, spacing, radius, typography } = useTheme();
  const haptic = useHaptic();
  const insets = useSafeAreaInsets();
  const me = useMemo(() => makeMe(), []);
  const { selfPhotos, selfPrompts, selfInterests, settings } = useUserData();

  const photos = selfPhotos.length ? selfPhotos : me.photos.map((p) => p.uri);
  const prompts = selfPrompts.length ? selfPrompts : me.prompts;
  const interests = (selfInterests.length
    ? selfInterests.map((id) => INTERESTS_BY_ID.get(id))
    : me.interests).filter(Boolean);

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 200 }}>
        {photos.map((uri, idx) => (
          <View key={`${uri}_${idx}`} style={{ width: W, aspectRatio: 0.75 }}>
            <Image source={{ uri }} style={StyleSheet.absoluteFill} />
            <LinearGradient colors={['transparent', 'rgba(0,0,0,0.9)']} locations={[0.5, 1]} style={StyleSheet.absoluteFill} />
            <View style={{ position: 'absolute', bottom: 24, left: 24, right: 24 }}>
              {idx === 0 ? (
                <>
                  <Text style={[typography.displayMedium, { color: '#fff' }]}>
                    {settings.displayName ?? me.name}{' '}
                    <Text style={[typography.h1, { color: '#ffffffcc' }]}>{settings.age ?? me.age}</Text>
                  </Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                    <Ionicons name="location" size={14} color="#ffffffcc" />
                    <Text style={[typography.caption, { color: '#ffffffcc', marginLeft: 4 }]}>
                      {settings.city ?? me.city} · {Math.floor(me.distanceMiles)} mi away
                    </Text>
                  </View>
                  <Text style={[typography.body, { color: '#fff', marginTop: 10 }]} numberOfLines={3}>
                    {settings.bio ?? me.bio}
                  </Text>
                </>
              ) : (
                <Text style={[typography.caption, { color: '#ffffffcc' }]}>Photo {idx + 1}</Text>
              )}
            </View>
          </View>
        ))}

        <View style={{ backgroundColor: '#000', paddingBottom: 32 }}>
          <SectionHeader title="About" icon="person" />
          <View style={{ paddingHorizontal: spacing.lg }}>
            <GlassCard>
              <InfoRow label="Job" value={settings.job ?? me.job ?? ''} icon="briefcase" />
              <InfoRow label="School" value={me.school ?? ''} icon="school" />
              <InfoRow label="Drinking" value={(settings.drinking ?? me.drinking) ?? ''} icon="wine" />
              <InfoRow label="Smoking" value={(settings.smoking ?? me.smoking) ?? ''} icon="cloud" />
              <InfoRow label="Zodiac" value={me.zodiac ?? ''} icon="sparkles" />
              <InfoRow label="Looking for" value={settings.intent ?? me.intent ?? 'long-term'} icon="heart" />
            </GlassCard>
          </View>

          <SectionHeader title="Prompts" icon="chatbubble" />
          {prompts.slice(0, 3).map((p) => (
            <View key={p.id} style={{ paddingHorizontal: spacing.lg, marginBottom: spacing.sm }}>
              <GlassCard>
                <Text style={[typography.caption, { color: palette.primary, fontWeight: '700', textTransform: 'uppercase' }]}>
                  {p.question}
                </Text>
                <Text style={[typography.h3, { color: palette.text, marginTop: spacing.sm }]}>{p.answer}</Text>
              </GlassCard>
            </View>
          ))}

          <SectionHeader title="Interests" icon="sparkles" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: spacing.lg, gap: 8 }}>
            {(interests as { id: string; name: string; emoji: string }[]).map((i) => (
              <Chip key={i.id} label={i.name} emoji={i.emoji} onPress={() => haptic('light')} />
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={[styles.topBar, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => nav.goBack()} style={styles.iconBtn}>
          <Ionicons name="close" size={22} color="#fff" />
        </Pressable>
        <View style={styles.previewBadge}>
          <Ionicons name="eye" size={14} color="#fff" />
          <Text style={[typography.caption, { color: '#fff', marginLeft: 4, fontWeight: '700' }]}>Preview mode</Text>
        </View>
        <View style={{ width: 44 }} />
      </View>

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 16 }]}>
        <NeuButton
          icon="create"
          label="Continue editing"
          variant="glass"
          onPress={() => nav.goBack()}
        />
      </View>
    </View>
  );
};

interface InfoRowProps {
  label: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
}
const InfoRow: React.FC<InfoRowProps> = ({ label, value, icon }) => {
  const { palette, typography } = useTheme();
  if (!value) return null;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 6 }}>
      <Ionicons name={icon} size={16} color={palette.primary} />
      <Text style={[typography.caption, { color: palette.textMuted, marginLeft: 8, width: 100 }]}>{label}</Text>
      <Text style={[typography.bodyStrong, { color: palette.text }]}>{value}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 20,
    alignItems: 'center',
  },
});
