import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../../theme/ThemeProvider';
import { useHaptic } from '../../hooks/useHaptic';
import { useUserData } from '../../context/UserDataContext';
import { useToast } from '../../context/ToastContext';
import { ScreenHeader } from '../../components/ScreenHeader';
import { GlassCard } from '../../components/GlassCard';
import { NeuButton } from '../../components/NeuButton';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { SectionHeader } from '../../components/SectionHeader';
import { PLANS, BOOSTS, SUPER_LIKE_PACKS, PAYMENT_METHODS } from '../../data/plans';
import type { SettingsStackParamList } from '../../navigation/types';

type Nav = NativeStackNavigationProp<SettingsStackParamList, 'Subscribe'>;

export const SubscribeScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const route = useRoute<RouteProp<SettingsStackParamList, 'Subscribe'>>();
  const { palette, spacing, radius, typography } = useTheme();
  const haptic = useHaptic();
  const toast = useToast();
  const { setPremium } = useUserData();
  const [method, setMethod] = useState(PAYMENT_METHODS[0]!.id);
  const [upi, setUpi] = useState('');
  const [promo, setPromo] = useState('');
  const [stage, setStage] = useState<'review' | 'auth' | 'done'>('review');

  const item = useMemo(() => {
    const plan = PLANS.find((p) => p.id === route.params.planId);
    if (plan) return { kind: 'plan' as const, id: plan.id, title: plan.title, subtitle: plan.subtitle, price: plan.pricePerMonth * plan.durationMonths, gradient: plan.gradient };
    const boost = BOOSTS.find((b) => b.id === route.params.planId);
    if (boost) return { kind: 'boost' as const, id: boost.id, title: boost.label, subtitle: `${boost.minutes} min`, price: boost.price, gradient: palette.gradientA };
    const pack = SUPER_LIKE_PACKS.find((p) => p.id === route.params.planId);
    if (pack) return { kind: 'superlike' as const, id: pack.id, title: pack.label, subtitle: 'super likes pack', price: pack.price, gradient: palette.gradientC };
    return { kind: 'plan' as const, id: 'unknown', title: 'Unknown item', subtitle: '—', price: 0, gradient: palette.gradientA };
  }, [palette.gradientA, palette.gradientC, route.params.planId]);

  const selectedMethod = PAYMENT_METHODS.find((p) => p.id === method) ?? PAYMENT_METHODS[0]!;
  const subtotal = item.price;
  const discount = promo.trim().toLowerCase() === 'lovex50' ? Math.round(subtotal * 0.5) : 0;
  const total = subtotal - discount;

  const pay = () => {
    haptic('success');
    setStage('auth');
    setTimeout(() => {
      setStage('done');
      if (item.kind === 'plan') setPremium(true);
      toast.success('Payment successful', 'Welcome to DateX Premium');
    }, 1600);
  };

  if (stage === 'done') {
    return (
      <View style={{ flex: 1, backgroundColor: palette.background, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Animated.View entering={FadeIn.duration(400)}>
          <LinearGradient colors={palette.gradientPremium} style={styles.successHero}>
            <Ionicons name="checkmark" size={48} color="#fff" />
          </LinearGradient>
        </Animated.View>
        <Animated.View entering={FadeInUp.delay(120).duration(400)}>
          <Text style={[typography.displayMedium, { color: palette.text, textAlign: 'center', marginTop: spacing.lg }]}>
            You’re in!
          </Text>
          <Text style={[typography.body, { color: palette.textMuted, textAlign: 'center', marginTop: spacing.sm }]}>
            {item.title} activated. Enjoy the premium glow.
          </Text>
        </Animated.View>
        <NeuButton
          icon="heart"
          label="Back to swiping"
          variant="primary"
          fullWidth
          style={{ marginTop: spacing.xl }}
          onPress={() => nav.popToTop()}
        />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: palette.background }}>
      <ScreenHeader title="Checkout" subtitle="Review and pay securely" onBack={() => nav.goBack()} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 220 }}>
        <LinearGradient colors={item.gradient} style={[styles.hero, { borderRadius: radius.xl }]}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.caption, { color: '#ffffffcc', textTransform: 'uppercase' }]}>{item.kind}</Text>
            <Text style={[typography.h1, { color: '#fff', marginTop: 2 }]}>{item.title}</Text>
            <Text style={[typography.caption, { color: '#ffffffcc', marginTop: 2 }]}>{item.subtitle}</Text>
          </View>
          <Text style={[typography.displayMedium, { color: '#fff' }]}>₹{total}</Text>
        </LinearGradient>

        <SectionHeader title="Payment method" icon="card" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, paddingHorizontal: spacing.lg }}>
          {PAYMENT_METHODS.map((pm) => (
            <AnimatedPressable key={pm.id} haptic="selection" onPress={() => setMethod(pm.id)}>
              <View
                style={[
                  styles.method,
                  {
                    borderColor: pm.id === method ? palette.primary : palette.glassBorder,
                    backgroundColor: pm.id === method ? palette.primary + '22' : palette.surfaceAlt,
                  },
                ]}
              >
                <Ionicons name={pm.icon as any} size={18} color={pm.id === method ? palette.primary : palette.text} />
                <Text style={[typography.caption, { color: palette.text, marginLeft: 6, fontWeight: '600' }]}>{pm.label}</Text>
              </View>
            </AnimatedPressable>
          ))}
        </View>

        {selectedMethod.kind === 'upi' ? (
          <GlassCard style={{ marginTop: spacing.md, marginHorizontal: spacing.lg }}>
            <Text style={[typography.bodyStrong, { color: palette.text }]}>Your UPI ID</Text>
            <TextInput
              value={upi}
              onChangeText={setUpi}
              placeholder="yourname@upi"
              placeholderTextColor={palette.textFaint}
              style={{ color: palette.text, fontSize: 16, marginTop: 6, borderBottomWidth: 1, borderBottomColor: palette.glassBorder, paddingVertical: 6 }}
            />
            <Text style={[typography.caption, { color: palette.textMuted, marginTop: 8 }]}>
              You’ll get a push from {selectedMethod.label}
            </Text>
          </GlassCard>
        ) : selectedMethod.kind === 'card' ? (
          <GlassCard style={{ marginTop: spacing.md, marginHorizontal: spacing.lg }}>
            <Text style={[typography.bodyStrong, { color: palette.text }]}>{selectedMethod.label}</Text>
            <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: 8 }}>
              <Field placeholder="MM / YY" />
              <Field placeholder="CVV" secure />
            </View>
            <Text style={[typography.caption, { color: palette.textMuted, marginTop: 8 }]}>
              Card stored tokenised via Razorpay mock.
            </Text>
          </GlassCard>
        ) : selectedMethod.kind === 'netbanking' ? (
          <GlassCard style={{ marginTop: spacing.md, marginHorizontal: spacing.lg }}>
            <Text style={[typography.bodyStrong, { color: palette.text }]}>{selectedMethod.label}</Text>
            <Text style={[typography.caption, { color: palette.textMuted, marginTop: 6 }]}>
              You’ll be redirected to your bank’s secure portal.
            </Text>
          </GlassCard>
        ) : (
          <GlassCard style={{ marginTop: spacing.md, marginHorizontal: spacing.lg }}>
            <Text style={[typography.bodyStrong, { color: palette.text }]}>{selectedMethod.label}</Text>
            <Text style={[typography.caption, { color: palette.textMuted, marginTop: 6 }]}>
              Pay from your wallet balance in one tap.
            </Text>
          </GlassCard>
        )}

        <SectionHeader title="Promo code" icon="pricetag" />
        <GlassCard style={{ marginHorizontal: spacing.lg, flexDirection: 'row', alignItems: 'center' }}>
          <TextInput
            value={promo}
            onChangeText={setPromo}
            placeholder="Try LOVEX50"
            placeholderTextColor={palette.textFaint}
            autoCapitalize="characters"
            style={{ color: palette.text, fontSize: 16, flex: 1 }}
          />
          <NeuButton size="sm" label="Apply" variant="ghost" onPress={() => {
            haptic('selection');
            if (promo.trim().toLowerCase() === 'lovex50') toast.success('Code applied', '50% off today');
            else if (promo.trim()) toast.error('Invalid code');
          }} />
        </GlassCard>

        <SectionHeader title="Summary" icon="receipt" />
        <GlassCard style={{ marginHorizontal: spacing.lg }}>
          <Row label="Subtotal" value={`₹${subtotal}`} />
          <Row label="Promo (LOVEX50)" value={`- ₹${discount}`} />
          <Row label="Taxes" value="included" />
          <View style={{ height: 8 }} />
          <Row label="Total" value={`₹${total}`} bold />
        </GlassCard>

        <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: spacing.lg, marginTop: spacing.md }}>
          <Ionicons name="lock-closed" size={14} color={palette.textMuted} />
          <Text style={[typography.caption, { color: palette.textMuted, marginLeft: 6 }]}>
            Secure checkout — payment details never stored on our servers.
          </Text>
        </View>

        <NeuButton
          icon={stage === 'auth' ? 'time' : 'shield-checkmark'}
          label={stage === 'auth' ? 'Authorising…' : `Pay ₹${total}`}
          variant="primary"
          fullWidth
          loading={stage === 'auth'}
          style={{ marginTop: spacing.lg, marginHorizontal: spacing.lg }}
          onPress={pay}
        />
      </ScrollView>
    </View>
  );
};

interface FieldProps {
  placeholder: string;
  secure?: boolean;
}
const Field: React.FC<FieldProps> = ({ placeholder, secure }) => {
  const { palette } = useTheme();
  const [v, setV] = useState('');
  return (
    <TextInput
      value={v}
      onChangeText={setV}
      placeholder={placeholder}
      secureTextEntry={secure}
      placeholderTextColor={palette.textFaint}
      keyboardType="numeric"
      style={{
        flex: 1,
        color: palette.text,
        fontSize: 16,
        borderBottomWidth: 1,
        borderBottomColor: palette.glassBorder,
        paddingVertical: 6,
      }}
    />
  );
};

interface RowProps {
  label: string;
  value: string;
  bold?: boolean;
}
const Row: React.FC<RowProps> = ({ label, value, bold }) => {
  const { palette, typography } = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}>
      <Text style={[bold ? typography.bodyStrong : typography.caption, { color: palette.textMuted }]}>{label}</Text>
      <Text style={[bold ? typography.bodyStrong : typography.body, { color: palette.text }]}>{value}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  hero: {
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  method: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  successHero: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
