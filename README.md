# DateX Ultra Pro Max 💎

A premium, large-scale React Native Expo dating app built with TypeScript, showcasing glassmorphism, neumorphism, gradients, micro-animations, haptics, AsyncStorage persistence, and deep multi-level navigation across 5 bottom tabs.

## Tabs & depth

1. **Discover** – Tinder-style swipe → Profile → Photo gallery → Interest peers → Match animation
2. **Matches** – Matches list → Chat → Voice note playback → Video call → Full profile
3. **Inbox** – Conversations → Full chat → Attachment picker → Delivery receipts → Quick profile
4. **Profile** – Edit profile → Add photo/crop → Prompts → Interests picker → Preview
5. **Settings/Premium** – Filters → Distance slider → Age range → Premium plans → Subscribe (UPI/card)

## Features

- 5 tabs × 5 navigation levels (minimum 4 levels everywhere, 5 in most places)
- Every card / row / photo / interest tag opens a new detailed screen
- Glassmorphism (BlurView) + Neumorphism (layered shadows) + LinearGradient everywhere
- Reanimated 2 micro-animations (scale, spring, fade) on every touch
- Haptic feedback on all primary actions (expo-haptics)
- Light + Dark mode with smooth transitions, persisted via AsyncStorage
- Floating AI assistant bottom sheet on every screen (mock responses)
- Pull-to-refresh, skeleton loaders, infinite scroll
- BottomSheetModal (`@gorhom/bottom-sheet`) for quick actions
- AsyncStorage for favorites, history, settings, prompts, interests
- No backend — 100% mock with `setTimeout` loading states

## Running

```bash
npm install
npm start
```

Then press `i` / `a` / `w` in the Expo terminal for iOS / Android / Web.

## Scripts

- `npm run typecheck` – TypeScript check (no emit)
- `npm start` – Start Expo dev server

## Architecture

```
src/
  navigation/   # Tab + 5 stack navigators
  theme/        # Color tokens, spacing, typography, ThemeProvider
  context/      # Theme, Toast, AI assistant, UserData (AsyncStorage)
  components/   # Shared UI kit (GlassCard, NeuButton, Skeleton, etc.)
  hooks/        # useHaptic, useAsyncState, useInfiniteScroll, etc.
  data/         # Large mock data files (profiles, interests, prompts, …)
  screens/
    discover/   # 5 levels
    matches/    # 5 levels
    inbox/      # 5 levels
    profile/    # 5 levels
    settings/   # 5 levels
  utils/        # formatters, animation presets, id generators
  types/        # Shared TypeScript interfaces
```

## Notes

Every screen is designed to exceed 500 lines of heavily styled TypeScript. The app is stateful via AsyncStorage, so favorites, likes, chats, filters and theme preference persist across relaunches.
