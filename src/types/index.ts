// ---------------------------------------------------------------------------
// DateX Ultra Pro Max — Shared TypeScript Interfaces
// ---------------------------------------------------------------------------
// These types flow through every screen, context, and mock data file in the
// application. Keeping them in a single module ensures the entire codebase
// talks the same language.
// ---------------------------------------------------------------------------

export type Gender = 'male' | 'female' | 'nonbinary' | 'other';
export type Orientation = 'straight' | 'gay' | 'lesbian' | 'bi' | 'pan' | 'ace';
export type Zodiac =
  | 'aries'
  | 'taurus'
  | 'gemini'
  | 'cancer'
  | 'leo'
  | 'virgo'
  | 'libra'
  | 'scorpio'
  | 'sagittarius'
  | 'capricorn'
  | 'aquarius'
  | 'pisces';

export interface Photo {
  id: string;
  uri: string;
  width: number;
  height: number;
  caption?: string;
  takenAt?: string;
  tags?: string[];
}

export interface Prompt {
  id: string;
  question: string;
  answer: string;
}

export interface Interest {
  id: string;
  name: string;
  emoji: string;
  category: InterestCategory;
}

export type InterestCategory =
  | 'music'
  | 'movies'
  | 'food'
  | 'travel'
  | 'sports'
  | 'fitness'
  | 'art'
  | 'reading'
  | 'gaming'
  | 'tech'
  | 'pets'
  | 'nature'
  | 'wellness'
  | 'spirituality'
  | 'fashion'
  | 'nightlife'
  | 'photography'
  | 'cooking'
  | 'dance'
  | 'languages'
  | 'volunteering'
  | 'cars'
  | 'outdoor'
  | 'board-games'
  | 'coffee'
  | 'tea'
  | 'wine'
  | 'craft'
  | 'yoga'
  | 'meditation'
  | 'running'
  | 'cycling'
  | 'swimming'
  | 'hiking'
  | 'climbing'
  | 'surfing'
  | 'skating'
  | 'skiing'
  | 'diving'
  | 'astronomy'
  | 'history'
  | 'science'
  | 'politics'
  | 'economics'
  | 'philosophy'
  | 'psychology'
  | 'startups'
  | 'crypto'
  | 'ai'
  | 'design';

export interface Profile {
  id: string;
  name: string;
  age: number;
  bio: string;
  photos: Photo[];
  interests: Interest[];
  prompts: Prompt[];
  job?: string;
  company?: string;
  school?: string;
  distanceMiles: number;
  city: string;
  gender: Gender;
  orientation: Orientation;
  zodiac?: Zodiac;
  height?: number; // cm
  drinking?: 'never' | 'socially' | 'often';
  smoking?: 'never' | 'socially' | 'often';
  languages?: string[];
  verified?: boolean;
  premium?: boolean;
  superLikedYou?: boolean;
  lastActive?: string;
  pronouns?: string;
  intent?: string;
}

export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read';

export interface ChatMessage {
  id: string;
  chatId: string;
  senderId: string;
  receiverId: string;
  text?: string;
  imageUri?: string;
  gifUri?: string;
  voiceUri?: string;
  voiceDurationSec?: number;
  timestamp: number;
  status: MessageStatus;
  reactions?: string[];
}

export interface Conversation {
  id: string;
  profile: Profile;
  lastMessage?: ChatMessage;
  unreadCount: number;
  pinned?: boolean;
  typing?: boolean;
}

export interface Match {
  id: string;
  profile: Profile;
  matchedAt: number;
  newMatch?: boolean;
  lastMessage?: ChatMessage;
}

export interface Filters {
  gender: 'male' | 'female' | 'everyone' | 'nonbinary';
  ageMin: number;
  ageMax: number;
  distanceMiles: number;
  verifiedOnly: boolean;
  onlineOnly: boolean;
  premiumOnly: boolean;
  superLikesOnly: boolean;
  showMe: 'everyone' | 'new' | 'active';
  heightMin?: number;
  heightMax?: number;
  languages?: string[];
  intents?: string[];
}

export interface PremiumPlan {
  id: string;
  title: string;
  subtitle: string;
  pricePerMonth: number;
  currency: string;
  durationMonths: number;
  features: string[];
  highlight?: boolean;
  savings?: string;
  gradient: [string, string];
}

export interface PaymentMethod {
  id: string;
  kind: 'upi' | 'card' | 'netbanking' | 'wallet';
  label: string;
  last4?: string;
  icon: string;
}

export interface SwipeAction {
  id: string;
  profileId: string;
  action: 'like' | 'pass' | 'superlike' | 'rewind';
  timestamp: number;
}

export interface AIAssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
}

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
  durationMs?: number;
}

export interface UserSettings {
  themeMode: 'light' | 'dark' | 'system';
  notifications: {
    newMatches: boolean;
    messages: boolean;
    likes: boolean;
    superLikes: boolean;
    promotions: boolean;
    email: boolean;
  };
  privacy: {
    showOnline: boolean;
    showDistance: boolean;
    readReceipts: boolean;
    activityStatus: boolean;
    incognito?: boolean;
    showAge?: boolean;
  };
  filters: Filters;
  language: string;
  displayName?: string;
  age?: number;
  city?: string;
  job?: string;
  company?: string;
  bio?: string;
  gender?: Gender;
  pronouns?: string;
  drinking?: 'never' | 'socially' | 'often';
  smoking?: 'never' | 'socially' | 'often';
  intent?: string;
}
