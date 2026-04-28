import React, { useCallback } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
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
import { NeuButton } from '../../components/NeuButton';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { Chip } from '../../components/Chip';
import { SectionHeader } from '../../components/SectionHeader';
import { makeMe } from '../../data/profiles';
import type { ProfileStackParamList } from '../../navigation/types';

type Nav = NativeStackNavigationProp<ProfileStackParamList, 'ProfileEdit'>;

export const ProfileEditScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const { palette, spacing, radius, typography } = useTheme();
  const haptic = useHaptic();
  const toast = useToast();
  const { selfPhotos, selfInterests, selfPrompts, settings, updateSettings, setSelfPhotos } = useUserData();
  const me = React.useMemo(() => makeMe(), []);

  const photos = selfPhotos.length ? selfPhotos : me.photos.map((p) => p.uri);

  const moveUp = (index: number) => {
    if (index === 0) return;
    haptic('selection');
    const next = [...photos];
    [next[index - 1]!, next[index]!] = [next[index]!, next[index - 1]!];
    setSelfPhotos(next);
  };

  const removePhoto = (index: number) => {
    haptic('warning');
    const next = photos.filter((_, i) => i !== index);
    setSelfPhotos(next);
    toast.info('Photo removed');
  };

  const onChangeBio = useCallback(
    (text: string) => {
      updateSettings({ bio: text });
    },
    [updateSettings],
  );

  return (
    <View style={{ flex: 1, backgroundColor: palette.background }}>
      <ScreenHeader
        title="Edit profile"
        subtitle="This is how everyone else sees you"
        rightIcon="eye"
        onRightPress={() => nav.navigate('Preview')}
      />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 200 }}>
        <LinearGradient colors={palette.gradientPremium} style={[styles.banner, { borderRadius: radius.xl }]}>
          <Ionicons name="sparkles" size={20} color="#fff" />
          <Text style={[typography.bodyStrong, { color: '#fff', flex: 1, marginLeft: spacing.sm }]}>
            Your profile is 68% complete
          </Text>
          <NeuButton
            size="sm"
            label="Boost"
            variant="glass"
            onPress={() => {
              haptic('medium');
              toast.info('Profile boosted');
            }}
          />
        </LinearGradient>

        <SectionHeader title="Photos & videos" subtitle="Tap to reorder or replace" icon="images" />
        <View style={styles.photoGrid}>
          {photos.slice(0, 6).map((uri, idx) => (
            <AnimatedPressable
              key={`${uri}_${idx}`}
              haptic="light"
              onPress={() => nav.navigate('AddPhoto')}
              onLongPress={() => removePhoto(idx)}
              scaleTo={0.95}
              style={{ width: '32%', aspectRatio: 0.8, margin: '0.6%' }}
            >
              <View style={[styles.photoTile, { borderRadius: radius.md, borderColor: palette.glassBorder }]}>
                <Image source={{ uri }} style={StyleSheet.absoluteFill} />
                <LinearGradient colors={['transparent', 'rgba(0,0,0,0.7)']} style={StyleSheet.absoluteFill} />
                <View style={styles.photoBadge}>
                  <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>{idx + 1}</Text>
                </View>
                {idx > 0 ? (
                  <Pressable onPress={() => moveUp(idx)} style={[styles.reorder, { backgroundColor: palette.primary }]}>
                    <Ionicons name="arrow-up" size={12} color="#fff" />
                  </Pressable>
                ) : null}
              </View>
            </AnimatedPressable>
          ))}
          {Array.from({ length: Math.max(0, 6 - photos.length) }).map((_, idx) => (
            <AnimatedPressable
              key={`empty_${idx}`}
              haptic="selection"
              onPress={() => nav.navigate('AddPhoto')}
              style={{ width: '32%', aspectRatio: 0.8, margin: '0.6%' }}
            >
              <View style={[styles.addPhoto, { borderRadius: radius.md, borderColor: palette.glassBorder }]}>
                <Ionicons name="add-circle" size={26} color={palette.primary} />
                <Text style={[typography.caption, { color: palette.textMuted, marginTop: 4 }]}>Add</Text>
              </View>
            </AnimatedPressable>
          ))}
        </View>

        <SectionHeader title="Basics" subtitle="Name, age, location" icon="person" />
        <GlassCard>
          <Field label="Display name" value={settings.displayName ?? me.name} placeholder="Your first name" onChange={(t) => updateSettings({ displayName: t })} />
          <Field label="Age" value={`${settings.age ?? me.age}`} placeholder="Age" onChange={(t) => updateSettings({ age: Number(t) || undefined })} keyboardType="numeric" />
          <Field label="City" value={settings.city ?? me.city} placeholder="Where are you based?" onChange={(t) => updateSettings({ city: t })} />
          <Field label="Job" value={settings.job ?? me.job ?? ''} placeholder="Your occupation" onChange={(t) => updateSettings({ job: t })} />
          <Field label="Company" value={settings.company ?? me.company ?? ''} placeholder="Company / studio / school" onChange={(t) => updateSettings({ company: t })} />
        </GlassCard>

        <SectionHeader title="About me" subtitle="Keep it real" icon="chatbubble-ellipses" />
        <GlassCard>
          <TextInput
            multiline
            value={settings.bio ?? me.bio}
            onChangeText={onChangeBio}
            placeholder="Tell future dates what makes you tick"
            placeholderTextColor={palette.textFaint}
            style={{ color: palette.text, fontSize: 14, minHeight: 110, textAlignVertical: 'top' }}
            maxLength={500}
          />
          <Text style={[typography.caption, { color: palette.textFaint, textAlign: 'right', marginTop: 4 }]}>
            {(settings.bio ?? me.bio)?.length ?? 0} / 500
          </Text>
        </GlassCard>

        <SectionHeader
          title="Prompts"
          subtitle="Pick 3 questions — tap to edit"
          icon="help-circle"
          actionLabel="Pick"
          onAction={() => nav.navigate('PromptsPicker')}
        />
        <View style={{ gap: spacing.sm }}>
          {(selfPrompts.length ? selfPrompts : me.prompts).slice(0, 3).map((prompt, idx) => (
            <AnimatedPressable key={prompt.id ?? idx} onPress={() => nav.navigate('PromptsPicker')} haptic="selection">
              <GlassCard>
                <Text style={[typography.caption, { color: palette.primary, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.1 }]}>
                  {prompt.question}
                </Text>
                <Text style={[typography.body, { color: palette.text, marginTop: 6 }]}>{prompt.answer}</Text>
              </GlassCard>
            </AnimatedPressable>
          ))}
        </View>

        <SectionHeader
          title="Interests"
          subtitle="Shared interests unlock deeper matches"
          icon="sparkles"
          actionLabel="Edit"
          onAction={() => nav.navigate('InterestsPicker')}
        />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {(selfInterests.length ? selfInterests : me.interests.map((i) => i.id))
            .slice(0, 18)
            .map((id) => {
              const match = me.interests.find((i) => i.id === id) ?? me.interests[0]!;
              return <Chip key={id} label={match.name} emoji={match.emoji} onPress={() => nav.navigate('InterestsPicker')} />;
            })}
        </View>

        <SectionHeader title="Lifestyle" icon="leaf" />
        <GlassCard>
          <SelectorRow
            label="Gender"
            value={settings.gender ?? me.gender}
            options={['female', 'male', 'nonbinary', 'other']}
            onSelect={(v) => updateSettings({ gender: v as any })}
          />
          <SelectorRow
            label="Pronouns"
            value={settings.pronouns ?? me.pronouns ?? ''}
            options={['she/her', 'he/him', 'they/them', 'ask me']}
            onSelect={(v) => updateSettings({ pronouns: v })}
          />
          <SelectorRow
            label="Drinking"
            value={settings.drinking ?? me.drinking ?? ''}
            options={['never', 'socially', 'often']}
            onSelect={(v) => updateSettings({ drinking: v as any })}
          />
          <SelectorRow
            label="Smoking"
            value={settings.smoking ?? me.smoking ?? ''}
            options={['never', 'socially', 'often']}
            onSelect={(v) => updateSettings({ smoking: v as any })}
          />
          <SelectorRow
            label="Looking for"
            value={settings.intent ?? me.intent ?? ''}
            options={['long-term', 'short-term', 'friends', 'figuring it out']}
            onSelect={(v) => updateSettings({ intent: v })}
          />
        </GlassCard>

        <SectionHeader title="Privacy" icon="lock-closed" />
        <GlassCard>
          <ToggleRow
            icon="eye"
            label="Incognito mode"
            value={!!settings.privacy?.incognito}
            onToggle={(v) => updateSettings({ privacy: { ...settings.privacy, incognito: v } })}
          />
          <ToggleRow
            icon="location"
            label="Show distance"
            value={settings.privacy?.showDistance ?? true}
            onToggle={(v) => updateSettings({ privacy: { ...settings.privacy, showDistance: v } })}
          />
          <ToggleRow
            icon="person"
            label="Show age"
            value={settings.privacy?.showAge ?? true}
            onToggle={(v) => updateSettings({ privacy: { ...settings.privacy, showAge: v } })}
          />
        </GlassCard>

        <NeuButton
          icon="eye"
          label="Preview how others see me"
          variant="primary"
          fullWidth
          style={{ marginTop: spacing.lg }}
          onPress={() => nav.navigate('Preview')}
        />
      </ScrollView>
    </View>
  );
};

interface FieldProps {
  label: string;
  value: string;
  placeholder: string;
  onChange: (v: string) => void;
  keyboardType?: 'default' | 'numeric';
}
const Field: React.FC<FieldProps> = ({ label, value, placeholder, onChange, keyboardType = 'default' }) => {
  const { palette, typography } = useTheme();
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={[typography.caption, { color: palette.textMuted, marginBottom: 6 }]}>{label}</Text>
      <TextInput
        value={value}
        placeholder={placeholder}
        placeholderTextColor={palette.textFaint}
        onChangeText={onChange}
        keyboardType={keyboardType}
        style={{
          color: palette.text,
          fontSize: 16,
          borderBottomWidth: 1,
          borderBottomColor: palette.glassBorder,
          paddingVertical: 6,
        }}
      />
    </View>
  );
};

interface SelectorRowProps {
  label: string;
  value: string;
  options: string[];
  onSelect: (v: string) => void;
}
const SelectorRow: React.FC<SelectorRowProps> = ({ label, value, options, onSelect }) => {
  const { palette, typography, spacing } = useTheme();
  return (
    <View style={{ marginBottom: 10 }}>
      <Text style={[typography.caption, { color: palette.textMuted, marginBottom: 6 }]}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
        {options.map((opt) => (
          <Chip key={opt} label={opt} selected={value === opt} onPress={() => onSelect(opt)} />
        ))}
      </ScrollView>
    </View>
  );
};

interface ToggleRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: boolean;
  onToggle: (v: boolean) => void;
}
const ToggleRow: React.FC<ToggleRowProps> = ({ icon, label, value, onToggle }) => {
  const { palette, typography } = useTheme();
  const haptic = useHaptic();
  return (
    <Pressable
      onPress={() => {
        haptic('selection');
        onToggle(!value);
      }}
      style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10 }}
    >
      <Ionicons name={icon} size={18} color={palette.primary} />
      <Text style={[typography.body, { color: palette.text, marginLeft: 12, flex: 1 }]}>{label}</Text>
      <View
        style={{
          width: 44,
          height: 26,
          borderRadius: 13,
          backgroundColor: value ? palette.primary : palette.surfaceAlt,
          padding: 3,
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            width: 20,
            height: 20,
            borderRadius: 10,
            backgroundColor: '#fff',
            alignSelf: value ? 'flex-end' : 'flex-start',
          }}
        />
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  photoTile: {
    flex: 1,
    overflow: 'hidden',
    borderWidth: 1,
  },
  photoBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reorder: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPhoto: {
    flex: 1,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
