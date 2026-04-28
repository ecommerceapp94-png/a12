import React, { createContext, useCallback, useContext, useMemo } from 'react';
import { useAsyncStorageState } from '../hooks/useAsyncStorageState';
import type {
  ChatMessage,
  Filters,
  Prompt,
  SwipeAction,
  UserSettings,
} from '../types';

const KEYS = {
  favorites: '@datex/favorites',
  history: '@datex/history',
  likes: '@datex/likes',
  passes: '@datex/passes',
  superlikes: '@datex/superlikes',
  conversations: '@datex/conversations',
  settings: '@datex/settings',
  selfInterests: '@datex/self/interests',
  selfPrompts: '@datex/self/prompts',
  selfPhotos: '@datex/self/photos',
  premium: '@datex/premium',
} as const;

export const DEFAULT_FILTERS: Filters = {
  gender: 'everyone',
  ageMin: 20,
  ageMax: 45,
  distanceMiles: 35,
  verifiedOnly: false,
  onlineOnly: false,
  premiumOnly: false,
  superLikesOnly: false,
  showMe: 'everyone',
};

export const DEFAULT_SETTINGS: UserSettings = {
  themeMode: 'system',
  notifications: {
    newMatches: true,
    messages: true,
    likes: true,
    superLikes: true,
    promotions: false,
    email: false,
  },
  privacy: {
    showOnline: true,
    showDistance: true,
    readReceipts: true,
    activityStatus: true,
  },
  filters: DEFAULT_FILTERS,
  language: 'en',
};

interface UserDataContextValue {
  favorites: string[];
  toggleFavorite: (profileId: string) => void;
  history: SwipeAction[];
  pushHistory: (action: SwipeAction) => void;
  likes: string[];
  like: (profileId: string) => void;
  passes: string[];
  pass: (profileId: string) => void;
  superlikes: string[];
  superlike: (profileId: string) => void;
  rewind: () => SwipeAction | undefined;
  conversations: Record<string, ChatMessage[]>;
  appendMessage: (message: ChatMessage) => void;
  setConversationMessages: (chatId: string, messages: ChatMessage[]) => void;
  updateMessage: (chatId: string, id: string, patch: Partial<ChatMessage>) => void;
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => void;
  updateFilters: (patch: Partial<Filters>) => void;
  selfInterests: string[];
  setSelfInterests: (ids: string[]) => void;
  selfPrompts: Prompt[];
  setSelfPrompts: (prompts: Prompt[]) => void;
  selfPhotos: string[];
  setSelfPhotos: (photos: string[]) => void;
  premium: boolean;
  setPremium: (v: boolean) => void;
  hydrated: boolean;
}

const UserDataContext = createContext<UserDataContextValue | null>(null);

export const UserDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [favorites, setFavorites, h1] = useAsyncStorageState<string[]>(KEYS.favorites, []);
  const [history, setHistory, h2] = useAsyncStorageState<SwipeAction[]>(KEYS.history, []);
  const [likes, setLikes, h3] = useAsyncStorageState<string[]>(KEYS.likes, []);
  const [passes, setPasses, h4] = useAsyncStorageState<string[]>(KEYS.passes, []);
  const [superlikes, setSuperlikes, h5] = useAsyncStorageState<string[]>(KEYS.superlikes, []);
  const [conversations, setConversations, h6] = useAsyncStorageState<Record<string, ChatMessage[]>>(
    KEYS.conversations,
    {},
  );
  const [settings, setSettings, h7] = useAsyncStorageState<UserSettings>(
    KEYS.settings,
    DEFAULT_SETTINGS,
  );
  const [selfInterests, setSelfInterests, h8] = useAsyncStorageState<string[]>(
    KEYS.selfInterests,
    [],
  );
  const [selfPrompts, setSelfPrompts, h9] = useAsyncStorageState<Prompt[]>(
    KEYS.selfPrompts,
    [],
  );
  const [selfPhotos, setSelfPhotos, h10] = useAsyncStorageState<string[]>(
    KEYS.selfPhotos,
    [],
  );
  const [premium, setPremium, h11] = useAsyncStorageState<boolean>(KEYS.premium, false);

  const hydrated = h1 && h2 && h3 && h4 && h5 && h6 && h7 && h8 && h9 && h10 && h11;

  const toggleFavorite = useCallback(
    (profileId: string) =>
      setFavorites((prev) =>
        prev.includes(profileId) ? prev.filter((id) => id !== profileId) : [...prev, profileId],
      ),
    [setFavorites],
  );

  const pushHistory = useCallback(
    (action: SwipeAction) => setHistory((prev) => [action, ...prev].slice(0, 500)),
    [setHistory],
  );

  const like = useCallback(
    (profileId: string) => {
      setLikes((prev) => (prev.includes(profileId) ? prev : [profileId, ...prev]));
      pushHistory({
        id: `h_${profileId}_${Date.now()}`,
        profileId,
        action: 'like',
        timestamp: Date.now(),
      });
    },
    [setLikes, pushHistory],
  );

  const pass = useCallback(
    (profileId: string) => {
      setPasses((prev) => (prev.includes(profileId) ? prev : [profileId, ...prev]));
      pushHistory({
        id: `h_${profileId}_${Date.now()}`,
        profileId,
        action: 'pass',
        timestamp: Date.now(),
      });
    },
    [setPasses, pushHistory],
  );

  const superlike = useCallback(
    (profileId: string) => {
      setSuperlikes((prev) => (prev.includes(profileId) ? prev : [profileId, ...prev]));
      pushHistory({
        id: `h_${profileId}_${Date.now()}`,
        profileId,
        action: 'superlike',
        timestamp: Date.now(),
      });
    },
    [setSuperlikes, pushHistory],
  );

  const rewind = useCallback((): SwipeAction | undefined => {
    let popped: SwipeAction | undefined;
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      popped = prev[0];
      return prev.slice(1);
    });
    if (popped) {
      if (popped.action === 'like') setLikes((prev) => prev.filter((id) => id !== popped!.profileId));
      if (popped.action === 'pass') setPasses((prev) => prev.filter((id) => id !== popped!.profileId));
      if (popped.action === 'superlike')
        setSuperlikes((prev) => prev.filter((id) => id !== popped!.profileId));
    }
    return popped;
  }, [setHistory, setLikes, setPasses, setSuperlikes]);

  const appendMessage = useCallback(
    (message: ChatMessage) => {
      setConversations((prev) => {
        const arr = prev[message.chatId] ?? [];
        return { ...prev, [message.chatId]: [...arr, message] };
      });
    },
    [setConversations],
  );

  const setConversationMessages = useCallback(
    (chatId: string, messages: ChatMessage[]) => {
      setConversations((prev) => ({ ...prev, [chatId]: messages }));
    },
    [setConversations],
  );

  const updateMessage = useCallback(
    (chatId: string, id: string, patch: Partial<ChatMessage>) => {
      setConversations((prev) => {
        const arr = prev[chatId] ?? [];
        return {
          ...prev,
          [chatId]: arr.map((msg) => (msg.id === id ? { ...msg, ...patch } : msg)),
        };
      });
    },
    [setConversations],
  );

  const updateSettings = useCallback(
    (patch: Partial<UserSettings>) => setSettings((prev) => ({ ...prev, ...patch })),
    [setSettings],
  );

  const updateFilters = useCallback(
    (patch: Partial<Filters>) =>
      setSettings((prev) => ({ ...prev, filters: { ...prev.filters, ...patch } })),
    [setSettings],
  );

  const value = useMemo<UserDataContextValue>(
    () => ({
      favorites,
      toggleFavorite,
      history,
      pushHistory,
      likes,
      like,
      passes,
      pass,
      superlikes,
      superlike,
      rewind,
      conversations,
      appendMessage,
      setConversationMessages,
      updateMessage,
      settings,
      updateSettings,
      updateFilters,
      selfInterests,
      setSelfInterests,
      selfPrompts,
      setSelfPrompts,
      selfPhotos,
      setSelfPhotos,
      premium,
      setPremium,
      hydrated,
    }),
    [
      favorites,
      toggleFavorite,
      history,
      pushHistory,
      likes,
      like,
      passes,
      pass,
      superlikes,
      superlike,
      rewind,
      conversations,
      appendMessage,
      setConversationMessages,
      updateMessage,
      settings,
      updateSettings,
      updateFilters,
      selfInterests,
      setSelfInterests,
      selfPrompts,
      setSelfPrompts,
      selfPhotos,
      setSelfPhotos,
      premium,
      setPremium,
      hydrated,
    ],
  );

  return <UserDataContext.Provider value={value}>{children}</UserDataContext.Provider>;
};

export function useUserData(): UserDataContextValue {
  const ctx = useContext(UserDataContext);
  if (!ctx) throw new Error('useUserData must be used within UserDataProvider');
  return ctx;
}
