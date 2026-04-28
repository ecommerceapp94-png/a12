import type { PaymentMethod, PremiumPlan } from '../types';

export const PLANS: PremiumPlan[] = [
  {
    id: 'plan_gold_1m',
    title: 'DateX Gold',
    subtitle: '1 month',
    pricePerMonth: 899,
    currency: '₹',
    durationMonths: 1,
    features: [
      'Unlimited likes',
      'See who liked you',
      '5 super likes / day',
      'Rewind mistakes',
      'One boost per month',
    ],
    gradient: ['#f6d365', '#fda085'],
  },
  {
    id: 'plan_platinum_3m',
    title: 'DateX Platinum',
    subtitle: '3 months',
    pricePerMonth: 749,
    currency: '₹',
    durationMonths: 3,
    highlight: true,
    savings: 'Save 18%',
    features: [
      'Everything in Gold',
      'Priority likes — jump the queue',
      'Send a message before matching',
      '15 super likes / day',
      'See read receipts',
      '3 boosts per month',
    ],
    gradient: ['#a18cd1', '#fbc2eb'],
  },
  {
    id: 'plan_diamond_12m',
    title: 'DateX Diamond',
    subtitle: '12 months',
    pricePerMonth: 499,
    currency: '₹',
    durationMonths: 12,
    savings: 'Save 45%',
    features: [
      'Everything in Platinum',
      'Handpicked picks daily',
      'Incognito mode',
      'Unlimited super likes',
      'VIP support',
      'One boost per week',
    ],
    gradient: ['#5ddbff', '#9f7bff'],
  },
];

export const PAYMENT_METHODS: PaymentMethod[] = [
  { id: 'pm_upi_gpay', kind: 'upi', label: 'Google Pay', icon: 'logo-google' },
  { id: 'pm_upi_phonepe', kind: 'upi', label: 'PhonePe', icon: 'phone-portrait' },
  { id: 'pm_upi_paytm', kind: 'upi', label: 'Paytm', icon: 'wallet' },
  { id: 'pm_upi_bhim', kind: 'upi', label: 'BHIM UPI', icon: 'qr-code' },
  { id: 'pm_card_visa', kind: 'card', label: 'Visa •••• 4242', last4: '4242', icon: 'card' },
  { id: 'pm_card_master', kind: 'card', label: 'Mastercard •••• 1337', last4: '1337', icon: 'card' },
  { id: 'pm_card_rupay', kind: 'card', label: 'RuPay •••• 9090', last4: '9090', icon: 'card' },
  { id: 'pm_netbank_hdfc', kind: 'netbanking', label: 'HDFC NetBanking', icon: 'business' },
  { id: 'pm_netbank_icici', kind: 'netbanking', label: 'ICICI NetBanking', icon: 'business' },
  { id: 'pm_wallet_amzn', kind: 'wallet', label: 'Amazon Pay', icon: 'cart' },
  { id: 'pm_wallet_mobikwik', kind: 'wallet', label: 'MobiKwik', icon: 'wallet' },
];

export const BOOSTS = [
  { id: 'boost_1', label: '1× Boost', minutes: 30, price: 199 },
  { id: 'boost_5', label: '5× Boosts', minutes: 150, price: 799, savings: 'Save 20%' },
  { id: 'boost_10', label: '10× Boosts', minutes: 300, price: 1399, savings: 'Save 30%' },
];

export const SUPER_LIKE_PACKS = [
  { id: 'sl_5', label: '5 Super Likes', price: 249 },
  { id: 'sl_25', label: '25 Super Likes', price: 999, savings: 'Save 20%' },
  { id: 'sl_60', label: '60 Super Likes', price: 1799, savings: 'Save 40%' },
];
