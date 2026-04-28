import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { NavigationContainer, DarkTheme, DefaultTheme, Theme } from '@react-navigation/native';
import { createBottomTabNavigator, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeProvider';
import { useHaptic } from '../hooks/useHaptic';
import type { RootTabParamList } from './types';
import { DiscoverNavigator } from './DiscoverNavigator';
import { MatchesNavigator } from './MatchesNavigator';
import { InboxNavigator } from './InboxNavigator';
import { ProfileNavigator } from './ProfileNavigator';
import { SettingsNavigator } from './SettingsNavigator';
import { FloatingAIButton } from '../components/FloatingAIButton';

const Tab = createBottomTabNavigator<RootTabParamList>();

const TAB_ICONS: Record<keyof RootTabParamList, [keyof typeof Ionicons.glyphMap, keyof typeof Ionicons.glyphMap]> = {
  Discover: ['flame-outline', 'flame'],
  Matches: ['heart-outline', 'heart'],
  Inbox: ['chatbubbles-outline', 'chatbubbles'],
  Profile: ['person-outline', 'person'],
  Settings: ['diamond-outline', 'diamond'],
};

const TabBar: React.FC<BottomTabBarProps> = ({ state, descriptors, navigation }) => {
  const { palette, spacing, radius, resolved } = useTheme();
  const haptic = useHaptic();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingBottom: insets.bottom }}>
      <View style={[styles.bar, { margin: spacing.md, borderRadius: radius.xxl, borderColor: palette.glassBorder }]}>
        <BlurView
          intensity={Platform.OS === 'android' ? 50 : 70}
          tint={resolved}
          style={StyleSheet.absoluteFill}
        />
        <LinearGradient
          colors={[
            resolved === 'dark' ? 'rgba(60,40,90,0.3)' : 'rgba(255,255,255,0.55)',
            resolved === 'dark' ? 'rgba(30,20,50,0.18)' : 'rgba(255,255,255,0.2)',
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.row}>
          {state.routes.map((route, index) => {
            const focused = state.index === index;
            const routeName = route.name as keyof RootTabParamList;
            const [outline, solid] = TAB_ICONS[routeName];
            return (
              <TabItem
                key={route.key}
                focused={focused}
                icon={focused ? solid : outline}
                label={route.name}
                gradient={palette.gradientLove}
                color={focused ? '#fff' : palette.textMuted}
                onPress={() => {
                  haptic('selection');
                  const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                  if (!event.defaultPrevented && !focused) {
                    navigation.navigate(route.name as never);
                  }
                }}
              />
            );
          })}
        </View>
      </View>
      <FloatingAIButton bottom={insets.bottom + 88} right={16} />
    </View>
  );
};

interface TabItemProps {
  focused: boolean;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  color: string;
  gradient: [string, string];
  onPress: () => void;
}

const TabItem: React.FC<TabItemProps> = ({ focused, icon, label, color, gradient, onPress }) => {
  const { palette, typography } = useTheme();
  const scale = useSharedValue(focused ? 1 : 0.9);
  scale.value = withSpring(focused ? 1.05 : 0.96, { damping: 16, stiffness: 180 });
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={[styles.item, anim]}>
      <Ionicons
        name={icon}
        size={22}
        color={focused ? palette.primary : color}
        onPress={onPress}
        suppressHighlighting
      />
      <Animated.Text
        style={[
          typography.caption,
          { color: focused ? palette.primary : color, marginTop: 4, fontWeight: focused ? '700' : '500' },
        ]}
      >
        {label}
      </Animated.Text>
      {focused ? (
        <LinearGradient
          colors={gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.focusLine}
        />
      ) : null}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  bar: {
    overflow: 'hidden',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  row: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  focusLine: {
    position: 'absolute',
    bottom: -4,
    width: 18,
    height: 3,
    borderRadius: 2,
  },
});

function buildNavTheme(palette: ReturnType<typeof useTheme>['palette'], dark: boolean): Theme {
  const base = dark ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      background: palette.background,
      card: palette.surface,
      text: palette.text,
      border: palette.glassBorder,
      primary: palette.primary,
      notification: palette.primary,
    },
  };
}

export const RootNavigator: React.FC = () => {
  const { palette, resolved } = useTheme();
  const navTheme = React.useMemo(() => buildNavTheme(palette, resolved === 'dark'), [palette, resolved]);
  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator
        screenOptions={{ headerShown: false }}
        tabBar={(props) => <TabBar {...props} />}
      >
        <Tab.Screen name="Discover" component={DiscoverNavigator} />
        <Tab.Screen name="Matches" component={MatchesNavigator} />
        <Tab.Screen name="Inbox" component={InboxNavigator} />
        <Tab.Screen name="Profile" component={ProfileNavigator} />
        <Tab.Screen name="Settings" component={SettingsNavigator} />
      </Tab.Navigator>
    </NavigationContainer>
  );
};
