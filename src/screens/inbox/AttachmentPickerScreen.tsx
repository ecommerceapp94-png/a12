import React, { useEffect, useMemo, useState } from 'react';
import {
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeProvider';
import { useHaptic } from '../../hooks/useHaptic';
import { useUserData } from '../../context/UserDataContext';
import { useToast } from '../../context/ToastContext';
import { ScreenHeader } from '../../components/ScreenHeader';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { Chip } from '../../components/Chip';
import { getProfileById, PROFILES } from '../../data/profiles';
import { uid } from '../../utils/id';
import type { InboxStackParamList } from '../../navigation/types';

type Nav = NativeStackNavigationProp<InboxStackParamList, 'AttachmentPicker'>;
type Route = RouteProp<InboxStackParamList, 'AttachmentPicker'>;

const { width: W } = Dimensions.get('window');
const THUMB = (W - 48) / 3;

interface MockPhoto {
  id: string;
  uri: string;
  album: string;
}

const ALBUMS = ['All photos', 'Recents', 'Favorites', 'Selfies', 'Screenshots', 'Travel'];

export const AttachmentPickerScreen: React.FC = () => {
  const nav = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { palette, spacing, radius, typography } = useTheme();
  const haptic = useHaptic();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const { appendMessage } = useUserData();
  const profile = useMemo(() => getProfileById(route.params.profileId) ?? PROFILES[0]!, [route.params.profileId]);

  const [album, setAlbum] = useState(ALBUMS[0]!);
  const [photos, setPhotos] = useState<MockPhoto[]>([]);
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    setPhotos(
      Array.from({ length: 36 }).map((_, i) => ({
        id: `pick_${i}`,
        uri: `https://picsum.photos/seed/picker_${i * 13 + 1}/400/400`,
        album: ALBUMS[(i % ALBUMS.length)] ?? ALBUMS[0]!,
      })),
    );
  }, []);

  const filtered = album === ALBUMS[0] ? photos : photos.filter((p) => p.album === album);

  const toggle = (id: string) => {
    haptic('selection');
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 6 ? [...prev, id] : prev,
    );
  };

  const send = () => {
    if (selected.length === 0) return;
    haptic('success');
    selected.forEach((id) => {
      const photo = photos.find((p) => p.id === id);
      if (!photo) return;
      appendMessage({
        id: uid('msg'),
        chatId: `chat_${profile.id}`,
        senderId: 'me',
        receiverId: profile.id,
        imageUri: photo.uri,
        timestamp: Date.now(),
        status: 'sending',
      });
    });
    toast.success('Photos sent', `${selected.length} photo${selected.length > 1 ? 's' : ''} to ${profile.name.split(' ')[0]}`);
    nav.goBack();
  };

  return (
    <View style={{ flex: 1, backgroundColor: palette.background }}>
      <ScreenHeader
        title="Attach media"
        subtitle={`${selected.length} of 6 selected`}
        onBack={() => nav.goBack()}
        rightIcon="camera"
        onRightPress={() => toast.info('Camera mocked', 'Would open camera here')}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, gap: spacing.sm }}
      >
        {ALBUMS.map((a) => (
          <Chip key={a} label={a} selected={album === a} onPress={() => setAlbum(a)} />
        ))}
      </ScrollView>

      <View style={{ flexDirection: 'row', paddingHorizontal: spacing.lg, marginTop: spacing.sm, gap: spacing.sm }}>
        <QuickAttach icon="location" label="Location" color={palette.info} onPress={() => toast.info('Location sent')} />
        <QuickAttach icon="musical-notes" label="Spotify" color={palette.success} onPress={() => toast.info('Song sent: Golden Hour')} />
        <QuickAttach icon="happy" label="Sticker" color={palette.accent} onPress={() => toast.info('Sticker sent')} />
        <QuickAttach icon="videocam" label="Video" color={palette.boost} onPress={() => toast.info('Video mocked')} />
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.md, paddingBottom: insets.bottom + 120 }}>
        <View style={styles.grid}>
          {filtered.map((photo) => {
            const active = selected.includes(photo.id);
            return (
              <AnimatedPressable
                key={photo.id}
                scaleTo={0.92}
                haptic="selection"
                onPress={() => toggle(photo.id)}
                style={{ width: THUMB, height: THUMB, margin: 4 }}
              >
                <View style={{ flex: 1, borderRadius: radius.md, overflow: 'hidden', borderWidth: active ? 3 : 0, borderColor: palette.primary }}>
                  <Image source={{ uri: photo.uri }} style={StyleSheet.absoluteFill} />
                  {active ? (
                    <LinearGradient colors={['transparent', palette.primary]} style={StyleSheet.absoluteFill} />
                  ) : null}
                  {active ? (
                    <View style={styles.selBadge}>
                      <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>{selected.indexOf(photo.id) + 1}</Text>
                    </View>
                  ) : null}
                </View>
              </AnimatedPressable>
            );
          })}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16, backgroundColor: palette.background, borderTopColor: palette.glassBorder }]}>
        <Pressable
          onPress={send}
          disabled={selected.length === 0}
          style={{ opacity: selected.length === 0 ? 0.4 : 1 }}
        >
          <LinearGradient colors={palette.gradientLove} style={[styles.sendBtn]}>
            <Ionicons name="send" size={18} color="#fff" />
            <Text style={[typography.button, { color: '#fff', marginLeft: 8 }]}>
              Send {selected.length > 0 ? `(${selected.length})` : ''}
            </Text>
          </LinearGradient>
        </Pressable>
      </View>
    </View>
  );
};

interface QuickAttachProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  color: string;
  onPress: () => void;
}
const QuickAttach: React.FC<QuickAttachProps> = ({ icon, label, color, onPress }) => {
  const { palette, typography } = useTheme();
  return (
    <AnimatedPressable onPress={onPress} haptic="light" style={{ flex: 1 }}>
      <View style={[styles.quick, { backgroundColor: palette.surfaceAlt, borderColor: palette.glassBorder }]}>
        <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: `${color}22`, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={icon} size={18} color={color} />
        </View>
        <Text style={[typography.caption, { color: palette.text, marginTop: 6, fontWeight: '600' }]}>{label}</Text>
      </View>
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  selBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#ff5a7e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 16,
    borderTopWidth: 1,
  },
  sendBtn: {
    paddingVertical: 14,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quick: {
    paddingVertical: 10,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
  },
});
