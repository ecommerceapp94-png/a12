import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../../theme/ThemeProvider';
import { useHaptic } from '../../hooks/useHaptic';
import { useUserData } from '../../context/UserDataContext';
import { ScreenHeader } from '../../components/ScreenHeader';
import { GlassCard } from '../../components/GlassCard';
import { NeuButton } from '../../components/NeuButton';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { SectionHeader } from '../../components/SectionHeader';
import { PLANS, BOOSTS, SUPER_LIKE_PACKS } from '../../data/plans';
import type { SettingsStackParamList } from '../../navigation/types';

type Nav = NativeStackNavigationProp<SettingsStackParamList, 'Premium'>;

const PERKS = [
  { icon: 'infinite' as const, label: 'Unlimited likes', caption: 'Swipe right all you want' },
  { icon: 'eye' as const, label: 'See who liked you', caption: 'Skip the guesswork' },
  { icon: 'star' as const, label: 'Super likes', caption: 'Stand out instantly' },
  { icon: 'flash' as const, label: 'Monthly boosts', caption: '10× visibility for 30 min' },
  { icon: 'arrow-undo' as const, label: 'Unlimited rewinds', caption: 'Undo a swipe anytime' },
  { icon: 'shield-checkmark' as const, label: 'Incognito mode', caption: 'Browse without being seen' },
  { icon: 'globe' as const, label: 'Passport / Travel mode', caption: 'Meet people anywhere' },
  { icon: 'sparkles' as const, label: 'Priority matches', caption: 'Jump the queue' },
];

export const PremiumScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const { palette, spacing, radius, typography } = useTheme();
  const haptic = useHaptic();
  const { premium } = useUserData();
  const [selectedPlan, setSelectedPlan] = useState(PLANS.find((p) => p.highlight)?.id ?? PLANS[0]!.id);

  return (
    <View style={{ flex: 1, backgroundColor: palette.background }}>
      <ScreenHeader title="Premium" subtitle={premium ? 'You’re a member ✨' : 'Unlock the best of DateX'} onBack={() => nav.goBack()} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 220 }}>
        <LinearGradient colors={palette.gradientPremium} style={[styles.hero, { borderRadius: radius.xl }]}>
          <Ionicons name="diamond" size={40} color="#fff" />
          <Text style={[typography.displayMedium, { color: '#fff', marginTop: spacing.sm, textAlign: 'center' }]}>
            DateX Premium
          </Text>
          <Text style={[typography.body, { color: '#ffffffcc', marginTop: 6, textAlign: 'center' }]}>
            Get 8x more matches, ad-free swiping, and exclusive control over what you see.
          </Text>
        </LinearGradient>

        <SectionHeader title="Perks" subtitle="Everything you unlock" icon="gift" />
        <View style={{ gap: spacing.sm, paddingHorizontal: spacing.lg }}>
          {PERKS.map((p) => (
            <GlassCard key={p.label}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={[styles.perkIcon, { backgroundColor: palette.primary + '33' }]}>
                  <Ionicons name={p.icon} size={18} color={palette.primary} />
                </View>
                <View style={{ marginLeft: 12, flex: 1 }}>
                  <Text style={[typography.bodyStrong, { color: palette.text }]}>{p.label}</Text>
                  <Text style={[typography.caption, { color: palette.textMuted, marginTop: 2 }]}>{p.caption}</Text>
                </View>
              </View>
            </GlassCard>
          ))}
        </View>

        <SectionHeader title="Plans" subtitle="Cancel anytime" icon="pricetag" />
        <View style={{ gap: spacing.sm, paddingHorizontal: spacing.lg }}>
          {PLANS.map((plan) => {
            const active = selectedPlan === plan.id;
            return (
              <AnimatedPressable
                key={plan.id}
                haptic="selection"
                onPress={() => setSelectedPlan(plan.id)}
              >
                <View
                  style={{
                    borderRadius: radius.xl,
                    overflow: 'hidden',
                    borderWidth: active ? 2 : 1,
                    borderColor: active ? palette.primary : palette.glassBorder,
                  }}
                >
                  <LinearGradient colors={plan.gradient} style={styles.planCard}>
                    <View style={{ flex: 1 }}>
                      <Text style={[typography.h2, { color: '#fff' }]}>{plan.title}</Text>
                      <Text style={[typography.caption, { color: '#ffffffcc', marginTop: 2 }]}>
                        {plan.subtitle}
                      </Text>
                      {plan.savings ? (
                        <View style={styles.savingsBadge}>
                          <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>{plan.savings}</Text>
                        </View>
                      ) : null}
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={[typography.h1, { color: '#fff' }]}>
                        {plan.currency}{plan.pricePerMonth}
                      </Text>
                      <Text style={[typography.caption, { color: '#ffffffcc' }]}>/month</Text>
                    </View>
                  </LinearGradient>
                  <View style={{ padding: spacing.md, backgroundColor: palette.surface }}>
                    {plan.features.slice(0, 5).map((feat) => (
                      <View key={feat} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 3 }}>
                        <Ionicons name="checkmark-circle" size={14} color={palette.primary} />
                        <Text style={[typography.caption, { color: palette.text, marginLeft: 6 }]}>{feat}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </AnimatedPressable>
            );
          })}
        </View>

        <SectionHeader title="Boosts" subtitle="Instant visibility burst" icon="rocket" />
        <View style={{ flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.lg }}>
          {BOOSTS.map((b) => (
            <AnimatedPressable key={b.id} haptic="selection" style={{ flex: 1 }} onPress={() => nav.navigate('Subscribe', { planId: b.id })}>
              <GlassCard style={{ alignItems: 'center' }}>
                <Ionicons name="flash" size={22} color={palette.boost} />
                <Text style={[typography.bodyStrong, { color: palette.text, marginTop: 6 }]}>{b.label}</Text>
                <Text style={[typography.caption, { color: palette.textMuted }]}>₹{b.price}</Text>
                {'savings' in b && b.savings ? (
                  <Text style={[typography.caption, { color: palette.success, marginTop: 4, fontWeight: '700' }]}>{b.savings}</Text>
                ) : null}
              </GlassCard>
            </AnimatedPressable>
          ))}
        </View>

        <SectionHeader title="Super like packs" icon="star" />
        <View style={{ flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.lg }}>
          {SUPER_LIKE_PACKS.map((p) => (
            <AnimatedPressable key={p.id} haptic="selection" style={{ flex: 1 }} onPress={() => nav.navigate('Subscribe', { planId: p.id })}>
              <GlassCard style={{ alignItems: 'center' }}>
                <Ionicons name="star" size={22} color={palette.superlike} />
                <Text style={[typography.bodyStrong, { color: palette.text, marginTop: 6 }]}>{p.label}</Text>
                <Text style={[typography.caption, { color: palette.textMuted }]}>₹{p.price}</Text>
                {'savings' in p && p.savings ? (
                  <Text style={[typography.caption, { color: palette.success, marginTop: 4, fontWeight: '700' }]}>{p.savings}</Text>
                ) : null}
              </GlassCard>
            </AnimatedPressable>
          ))}
        </View>

        <SectionHeader title="FAQ" icon="help-circle" />
        <View style={{ gap: spacing.sm, paddingHorizontal: spacing.lg }}>
          {[
            { q: 'Can I cancel anytime?', a: 'Yes, subscriptions cancel at the end of the current period.' },
            { q: 'Will my data stay private?', a: 'Always. Even premium analytics keep personal info encrypted.' },
            { q: 'Do I need a card?', a: 'No — UPI, netbanking, and wallets all work.' },
            { q: 'Refund policy?', a: 'Unused periods are refunded pro-rata per app-store policy.' },
          ].map((faq) => (
            <GlassCard key={faq.q}>
              <Text style={[typography.bodyStrong, { color: palette.text }]}>{faq.q}</Text>
              <Text style={[typography.caption, { color: palette.textMuted, marginTop: 6 }]}>{faq.a}</Text>
            </GlassCard>
          ))}
        </View>

        <NeuButton
          icon="rocket"
          label={premium ? 'Manage subscription' : 'Continue to checkout'}
          variant="primary"
          fullWidth
          style={{ marginTop: spacing.lg }}
          onPress={() => {
            haptic('success');
            nav.navigate('Subscribe', { planId: selectedPlan });
          }}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  hero: {
    padding: 24,
    alignItems: 'center',
  },
  perkIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
  },
  savingsBadge: {
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
});
