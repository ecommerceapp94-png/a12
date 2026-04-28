import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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
import { formatDistance } from '../../utils/formatters';
import type { SettingsStackParamList } from '../../navigation/types';

type Nav = NativeStackNavigationProp<SettingsStackParamList, 'Filters'>;

export const FiltersScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const { palette, spacing, radius, typography } = useTheme();
  const haptic = useHaptic();
  const toast = useToast();
  const { settings, updateFilters, updateSettings, premium } = useUserData();
  const filters = settings.filters;

  return (
    <View style={{ flex: 1, backgroundColor: palette.background }}>
      <ScreenHeader title="Filters" subtitle="Who shows up in Discover" />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 200 }}>
        <AnimatedPressable onPress={() => nav.navigate('Premium')}>
          <LinearGradient colors={palette.gradientPremium} style={[styles.premiumBanner, { borderRadius: radius.xl }]}>
            <View style={{ flex: 1 }}>
              <Text style={[typography.h3, { color: '#fff' }]}>{premium ? 'DateX Premium' : 'Unlock premium filters'}</Text>
              <Text style={[typography.caption, { color: '#ffffffcc', marginTop: 4 }]}>
                {premium
                  ? 'Advanced filters like verified, height, and lifestyle are on.'
                  : 'Filter by verified profiles, lifestyle, height, and more.'}
              </Text>
            </View>
            <Ionicons name="diamond" size={24} color="#fff" />
          </LinearGradient>
        </AnimatedPressable>

        <SectionHeader title="Interested in" subtitle="We’ll only show people who match this" icon="heart" />
        <GlassCard>
          <View style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' }}>
            {(['everyone', 'female', 'male', 'nonbinary'] as const).map((g) => (
              <Chip
                key={g}
                label={g === 'everyone' ? 'Everyone' : g === 'female' ? 'Women' : g === 'male' ? 'Men' : 'Non-binary'}
                selected={filters.gender === g}
                onPress={() => {
                  haptic('selection');
                  updateFilters({ gender: g });
                }}
              />
            ))}
          </View>
        </GlassCard>

        <SectionHeader title="Distance" subtitle="How far you’ll look" icon="navigate" actionLabel="Edit" onAction={() => nav.navigate('Distance')} />
        <AnimatedPressable haptic="selection" onPress={() => nav.navigate('Distance')}>
          <GlassCard>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="compass" size={22} color={palette.primary} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[typography.body, { color: palette.text }]}>Up to {formatDistance(filters.distanceMiles)}</Text>
                <Text style={[typography.caption, { color: palette.textMuted, marginTop: 2 }]}>
                  Tap to adjust from 1 to 100 miles
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={palette.textMuted} />
            </View>
          </GlassCard>
        </AnimatedPressable>

        <SectionHeader title="Age" subtitle="Who you want to meet" icon="calendar" actionLabel="Edit" onAction={() => nav.navigate('AgeRange')} />
        <AnimatedPressable haptic="selection" onPress={() => nav.navigate('AgeRange')}>
          <GlassCard>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="calendar" size={22} color={palette.primary} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[typography.body, { color: palette.text }]}>{filters.ageMin} – {filters.ageMax} years</Text>
                <Text style={[typography.caption, { color: palette.textMuted, marginTop: 2 }]}>
                  Tap to set min/max age
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={palette.textMuted} />
            </View>
          </GlassCard>
        </AnimatedPressable>

        <SectionHeader title="Lifestyle" subtitle="Premium filters" icon="leaf" />
        <GlassCard>
          <ToggleRow
            icon="shield-checkmark"
            label="Verified only"
            value={!!filters.verifiedOnly}
            onToggle={(v) => updateFilters({ verifiedOnly: v })}
          />
          <ToggleRow
            icon="diamond"
            label="Premium only"
            value={!!filters.premiumOnly}
            onToggle={(v) => updateFilters({ premiumOnly: v })}
          />
          <ToggleRow
            icon="star"
            label="Only show super likes"
            value={!!filters.superLikesOnly}
            onToggle={(v) => updateFilters({ superLikesOnly: v })}
          />
          <ToggleRow
            icon="radio"
            label="Online now"
            value={!!filters.onlineOnly}
            onToggle={(v) => updateFilters({ onlineOnly: v })}
          />
        </GlassCard>

        <SectionHeader title="Notifications" icon="notifications" />
        <GlassCard>
          <ToggleRow
            icon="heart"
            label="New matches"
            value={settings.notifications.newMatches}
            onToggle={(v) => updateSettings({ notifications: { ...settings.notifications, newMatches: v } })}
          />
          <ToggleRow
            icon="chatbubble"
            label="Messages"
            value={settings.notifications.messages}
            onToggle={(v) => updateSettings({ notifications: { ...settings.notifications, messages: v } })}
          />
          <ToggleRow
            icon="thumbs-up"
            label="Likes"
            value={settings.notifications.likes}
            onToggle={(v) => updateSettings({ notifications: { ...settings.notifications, likes: v } })}
          />
          <ToggleRow
            icon="star"
            label="Super likes"
            value={settings.notifications.superLikes}
            onToggle={(v) => updateSettings({ notifications: { ...settings.notifications, superLikes: v } })}
          />
          <ToggleRow
            icon="megaphone"
            label="Promotions"
            value={settings.notifications.promotions}
            onToggle={(v) => updateSettings({ notifications: { ...settings.notifications, promotions: v } })}
          />
        </GlassCard>

        <SectionHeader title="Appearance" icon="color-palette" />
        <GlassCard>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            {(['system', 'light', 'dark'] as const).map((mode) => (
              <Chip
                key={mode}
                label={mode}
                selected={settings.themeMode === mode}
                onPress={() => {
                  haptic('selection');
                  updateSettings({ themeMode: mode });
                }}
              />
            ))}
          </View>
        </GlassCard>

        <SectionHeader title="Account" icon="person" />
        <GlassCard>
          <AccountRow icon="help-circle" label="Help & support" onPress={() => toast.info('Support chat mocked')} />
          <AccountRow icon="document-text" label="Privacy policy" onPress={() => toast.info('Opens legal')} />
          <AccountRow icon="log-out" label="Log out" onPress={() => toast.info('Logged out (mock)')} danger />
        </GlassCard>

        <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg }}>
          <NeuButton icon="refresh" label="Reset filters" variant="ghost" onPress={() => {
            updateFilters({
              gender: 'everyone',
              ageMin: 20,
              ageMax: 45,
              distanceMiles: 35,
              verifiedOnly: false,
              premiumOnly: false,
              superLikesOnly: false,
              onlineOnly: false,
              showMe: 'everyone',
            });
            toast.info('Filters reset');
          }} />
          <NeuButton icon="diamond" label="Go Premium" variant="primary" onPress={() => nav.navigate('Premium')} />
        </View>
      </ScrollView>
    </View>
  );
};

interface ToggleProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: boolean;
  onToggle: (v: boolean) => void;
}
const ToggleRow: React.FC<ToggleProps> = ({ icon, label, value, onToggle }) => {
  const { palette, typography } = useTheme();
  const haptic = useHaptic();
  return (
    <Pressable
      onPress={() => {
        haptic('selection');
        onToggle(!value);
      }}
      style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12 }}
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

interface AccountRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  danger?: boolean;
}
const AccountRow: React.FC<AccountRowProps> = ({ icon, label, onPress, danger }) => {
  const { palette, typography } = useTheme();
  return (
    <Pressable onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12 }}>
      <Ionicons name={icon} size={18} color={danger ? palette.danger : palette.primary} />
      <Text style={[typography.body, { color: danger ? palette.danger : palette.text, marginLeft: 12, flex: 1 }]}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={palette.textMuted} />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  premiumBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 8,
  },
});
