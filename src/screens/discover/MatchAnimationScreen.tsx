import React, { useEffect, useMemo } from 'react';
import { Dimensions, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../../theme/ThemeProvider';
import { useHaptic } from '../../hooks/useHaptic';
import { getProfileById, makeMe, PROFILES } from '../../data/profiles';
import { NeuButton } from '../../components/NeuButton';
import { Avatar } from '../../components/Avatar';
import type { DiscoverStackParamList } from '../../navigation/types';

const { width: W, height: H } = Dimensions.get('window');

type Nav = NativeStackNavigationProp<DiscoverStackParamList, 'MatchAnimation'>;
type Route = RouteProp<DiscoverStackParamList, 'MatchAnimation'>;

export const MatchAnimationScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { palette, typography, spacing } = useTheme();
  const haptic = useHaptic();
  const me = useMemo(() => makeMe(), []);
  const other = useMemo(
    () => getProfileById(route.params.profileId) ?? PROFILES[0]!,
    [route.params.profileId],
  );

  const bgOpacity = useSharedValue(0);
  const titleScale = useSharedValue(0.8);
  const leftX = useSharedValue(-W);
  const rightX = useSharedValue(W);
  const heartScale = useSharedValue(0);
  const sparkle = useSharedValue(0);

  useEffect(() => {
    haptic('success');
    bgOpacity.value = withTiming(1, { duration: 400 });
    titleScale.value = withDelay(100, withSpring(1, { damping: 10 }));
    leftX.value = withDelay(100, withSpring(0, { damping: 14 }));
    rightX.value = withDelay(200, withSpring(0, { damping: 14 }));
    heartScale.value = withDelay(
      500,
      withSequence(withSpring(1.2, { damping: 8 }), withSpring(1, { damping: 14 })),
    );
    sparkle.value = withRepeat(
      withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [bgOpacity, haptic, heartScale, leftX, rightX, sparkle, titleScale]);

  const bgStyle = useAnimatedStyle(() => ({ opacity: bgOpacity.value }));
  const titleStyle = useAnimatedStyle(() => ({ transform: [{ scale: titleScale.value }] }));
  const leftAvatarStyle = useAnimatedStyle(() => ({ transform: [{ translateX: leftX.value }, { rotate: '-6deg' }] }));
  const rightAvatarStyle = useAnimatedStyle(() => ({ transform: [{ translateX: rightX.value }, { rotate: '6deg' }] }));
  const heartStyle = useAnimatedStyle(() => ({ transform: [{ scale: heartScale.value }] }));
  const sparkleStyle = useAnimatedStyle(() => ({
    opacity: 0.2 + sparkle.value * 0.8,
    transform: [{ scale: 0.9 + sparkle.value * 0.2 }],
  }));

  return (
    <Animated.View style={[styles.screen, bgStyle]}>
      <LinearGradient
        colors={palette.gradientLove}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.sparkleWrap, { justifyContent: 'space-between', alignItems: 'center' }]}>
        {[...Array(18)].map((_, i) => (
          <Animated.View
            key={i}
            style={[
              {
                position: 'absolute',
                top: (i * 54) % H,
                left: (i * 71) % W,
              },
              sparkleStyle,
            ]}
          >
            <Ionicons name="sparkles" size={10 + (i % 4) * 4} color="#ffffff88" />
          </Animated.View>
        ))}
      </View>

      <Animated.View style={[titleStyle, { alignItems: 'center', marginTop: H * 0.14 }]}>
        <Text style={[typography.displayLarge, { color: '#fff', letterSpacing: 2 }]}>It&apos;s a Match!</Text>
        <Text style={[typography.body, { color: '#ffffffcc', marginTop: 4 }]}>You and {other.name.split(' ')[0]} liked each other.</Text>
      </Animated.View>

      <View style={styles.avatars}>
        <Animated.View style={leftAvatarStyle}>
          <View style={[styles.avatarFrame]}>
            <Image source={{ uri: me.photos[0]?.uri }} style={styles.avatarImg} />
          </View>
        </Animated.View>
        <Animated.View style={[styles.heart, heartStyle]}>
          <Ionicons name="heart" size={42} color="#fff" />
        </Animated.View>
        <Animated.View style={rightAvatarStyle}>
          <View style={[styles.avatarFrame]}>
            <Image source={{ uri: other.photos[0]?.uri }} style={styles.avatarImg} />
          </View>
        </Animated.View>
      </View>

      <View style={{ alignItems: 'center', marginTop: spacing.xl }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
          <Avatar size={28} uri={me.photos[0]?.uri} name={me.name} />
          <Text style={[typography.caption, { color: '#fff', marginHorizontal: 8 }]}>+</Text>
          <Avatar size={28} uri={other.photos[0]?.uri} name={other.name} />
          <Text style={[typography.caption, { color: '#fff', marginLeft: 8 }]}>
            New chat unlocked
          </Text>
        </View>
      </View>

      <View style={[styles.actions, { paddingBottom: 80 }]}>
        <NeuButton
          label={`Say hi to ${other.name.split(' ')[0]}`}
          variant="glass"
          icon="chatbubble"
          haptic="medium"
          fullWidth
          onPress={() => {
            nav.goBack();
            (nav.getParent() as any)?.navigate('Matches', { screen: 'Chat', params: { profileId: other.id } });
          }}
        />
        <Pressable onPress={() => nav.goBack()} style={{ marginTop: 16 }}>
          <Text style={[typography.caption, { color: '#fff', textDecorationLine: 'underline' }]}>Keep swiping</Text>
        </Pressable>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sparkleWrap: {
    ...StyleSheet.absoluteFillObject,
  },
  avatars: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 32,
  },
  avatarFrame: {
    width: 140,
    height: 180,
    borderRadius: 18,
    borderWidth: 4,
    borderColor: '#fff',
    overflow: 'hidden',
    marginHorizontal: 12,
    backgroundColor: '#222',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  heart: {
    position: 'absolute',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 2,
    borderColor: '#fff',
  },
  actions: {
    alignSelf: 'stretch',
    paddingHorizontal: 32,
  },
});
