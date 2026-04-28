import React, { useMemo, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  ListRenderItemInfo,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../../theme/ThemeProvider';
import { useHaptic } from '../../hooks/useHaptic';
import { useToast } from '../../context/ToastContext';
import { getProfileById, PROFILES } from '../../data/profiles';
import { NeuButton } from '../../components/NeuButton';
import type { DiscoverStackParamList } from '../../navigation/types';
import type { Photo } from '../../types';

type Nav = NativeStackNavigationProp<DiscoverStackParamList, 'PhotoGallery'>;
type Route = RouteProp<DiscoverStackParamList, 'PhotoGallery'>;
const { width: W, height: H } = Dimensions.get('window');

export const PhotoGalleryScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { palette, typography, spacing, radius, resolved } = useTheme();
  const haptic = useHaptic();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const flatRef = useRef<FlatList<Photo>>(null);

  const profile = useMemo(() => getProfileById(route.params.profileId) ?? PROFILES[0]!, [route.params.profileId]);
  const [activeIndex, setActiveIndex] = useState(route.params.initialIndex ?? 0);

  const renderItem = ({ item }: ListRenderItemInfo<Photo>) => <ZoomablePhoto photo={item} />;

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <FlatList
        ref={flatRef}
        data={profile.photos}
        keyExtractor={(p) => p.id}
        horizontal
        pagingEnabled
        initialScrollIndex={route.params.initialIndex}
        getItemLayout={(_, index) => ({ length: W, offset: W * index, index })}
        showsHorizontalScrollIndicator={false}
        renderItem={renderItem}
        onMomentumScrollEnd={(e) => {
          const next = Math.round(e.nativeEvent.contentOffset.x / W);
          setActiveIndex(next);
          haptic('selection');
        }}
      />
      <BlurView
        intensity={Platform.OS === 'android' ? 40 : 50}
        tint={resolved === 'dark' ? 'dark' : 'light'}
        style={[styles.topBar, { paddingTop: insets.top + 10 }]}
      >
        <Pressable onPress={() => nav.goBack()} style={[styles.iconBtn, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
          <Ionicons name="close" size={22} color="#fff" />
        </Pressable>
        <View style={{ alignItems: 'center' }}>
          <Text style={[typography.bodyStrong, { color: '#fff' }]}>{profile.name}</Text>
          <Text style={[typography.caption, { color: '#ffffffcc' }]}>
            {activeIndex + 1} / {profile.photos.length} · {profile.photos[activeIndex]?.caption ?? ''}
          </Text>
        </View>
        <Pressable
          onPress={() => {
            haptic('selection');
            toast.info('Download simulated', 'Saved to your secret vault');
          }}
          style={[styles.iconBtn, { backgroundColor: 'rgba(0,0,0,0.5)' }]}
        >
          <Ionicons name="download" size={20} color="#fff" />
        </Pressable>
      </BlurView>

      <View style={[styles.indicatorRow, { bottom: insets.bottom + 32 }]}>
        {profile.photos.map((_, idx) => (
          <View
            key={idx}
            style={[
              styles.indicator,
              {
                backgroundColor: idx === activeIndex ? palette.primary : 'rgba(255,255,255,0.3)',
                width: idx === activeIndex ? 24 : 8,
              },
            ]}
          />
        ))}
      </View>

      <View style={[styles.actionsBar, { bottom: insets.bottom + 72 }]}>
        <NeuButton
          icon="share-social"
          label="Share"
          variant="glass"
          onPress={() => {
            haptic('selection');
            toast.info('Share sheet mocked', 'Copied link to clipboard');
          }}
        />
        <LinearGradient
          colors={palette.gradientLove}
          style={{ padding: 2, borderRadius: 999 }}
        >
          <NeuButton
            icon="chatbubble"
            label={`Message ${profile.name.split(' ')[0]}`}
            variant="glass"
            onPress={() => (nav.getParent() as any)?.navigate('Matches', { screen: 'Chat', params: { profileId: profile.id } })}
          />
        </LinearGradient>
      </View>
    </View>
  );
};

interface ZoomablePhotoProps {
  photo: Photo;
}

const ZoomablePhoto: React.FC<ZoomablePhotoProps> = ({ photo }) => {
  const scale = useSharedValue(1);
  const saved = useSharedValue(1);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const sx = useSharedValue(0);
  const sy = useSharedValue(0);

  const pinch = Gesture.Pinch()
    .onUpdate((e) => {
      scale.value = Math.max(1, Math.min(4, saved.value * e.scale));
    })
    .onEnd(() => {
      saved.value = scale.value;
      if (scale.value < 1.05) {
        scale.value = withSpring(1);
        saved.value = 1;
        tx.value = withSpring(0);
        ty.value = withSpring(0);
      }
    });

  const pan = Gesture.Pan()
    .minPointers(1)
    .maxPointers(1)
    .onUpdate((e) => {
      if (scale.value > 1) {
        tx.value = sx.value + e.translationX;
        ty.value = sy.value + e.translationY;
      }
    })
    .onEnd(() => {
      sx.value = tx.value;
      sy.value = ty.value;
    });

  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      if (scale.value > 1) {
        scale.value = withTiming(1, { duration: 200 });
        saved.value = 1;
        tx.value = withTiming(0);
        ty.value = withTiming(0);
        sx.value = 0;
        sy.value = 0;
      } else {
        scale.value = withTiming(2.2, { duration: 200 });
        saved.value = 2.2;
      }
    });

  const composed = Gesture.Simultaneous(pinch, pan, doubleTap);

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: tx.value },
      { translateY: ty.value },
      { scale: scale.value },
    ],
  }));

  return (
    <GestureDetector gesture={composed}>
      <Animated.View style={[{ width: W, height: H, justifyContent: 'center', alignItems: 'center' }, animStyle]}>
        <Image source={{ uri: photo.uri }} style={{ width: W, height: H }} resizeMode="contain" />
      </Animated.View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indicatorRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  indicator: {
    height: 4,
    borderRadius: 2,
  },
  actionsBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
});
