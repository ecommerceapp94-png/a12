import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Platform,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  SlideInDown,
  SlideOutDown,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../theme/ThemeProvider';
import { uid } from '../utils/id';
import type { Toast } from '../types';

interface ToastContextValue {
  show: (toast: Omit<Toast, 'id'>) => string;
  dismiss: (id: string) => void;
  success: (title: string, description?: string) => string;
  error: (title: string, description?: string) => string;
  info: (title: string, description?: string) => string;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { palette, spacing, radius, typography, resolved } = useTheme();
  const [queue, setQueue] = useState<Toast[]>([]);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: string) => {
    setQueue((prev) => prev.filter((t) => t.id !== id));
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const show = useCallback<ToastContextValue['show']>(
    (toast) => {
      const id = uid('toast');
      const next: Toast = { id, durationMs: 2500, ...toast };
      setQueue((prev) => [...prev.slice(-3), next]);
      const timer = setTimeout(() => dismiss(id), next.durationMs);
      timers.current.set(id, timer);
      return id;
    },
    [dismiss],
  );

  const success = useCallback<ToastContextValue['success']>(
    (title, description) => show({ type: 'success', title, description }),
    [show],
  );
  const error = useCallback<ToastContextValue['error']>(
    (title, description) => show({ type: 'error', title, description }),
    [show],
  );
  const info = useCallback<ToastContextValue['info']>(
    (title, description) => show({ type: 'info', title, description }),
    [show],
  );

  const value = useMemo<ToastContextValue>(
    () => ({ show, dismiss, success, error, info }),
    [show, dismiss, success, error, info],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <View pointerEvents="box-none" style={styles.host}>
        {queue.map((toast, index) => {
          const tint = toast.type === 'success' ? palette.success : toast.type === 'error' ? palette.danger : palette.info;
          const icon = toast.type === 'success' ? 'checkmark-circle' : toast.type === 'error' ? 'alert-circle' : 'information-circle';
          return (
            <Animated.View
              key={toast.id}
              entering={SlideInDown.springify().damping(18)}
              exiting={FadeOut.duration(180)}
              style={[
                styles.toastWrap,
                {
                  marginTop: index === 0 ? 0 : spacing.sm,
                  borderRadius: radius.lg,
                  borderColor: palette.glassBorder,
                },
              ]}
            >
              <BlurView
                intensity={Platform.OS === 'android' ? 40 : 60}
                tint={resolved === 'dark' ? 'dark' : 'light'}
                style={styles.blur}
              >
                <LinearGradient
                  colors={[`${tint}33`, `${tint}11`]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.gradient}
                />
                <Pressable
                  onPress={() => dismiss(toast.id)}
                  style={[styles.toast, { padding: spacing.lg }]}
                >
                  <Ionicons name={icon} size={22} color={tint} />
                  <View style={[styles.content, { marginLeft: spacing.md }]}>
                    <Text style={[typography.bodyStrong, { color: palette.text }]}>
                      {toast.title}
                    </Text>
                    {toast.description ? (
                      <Text
                        style={[
                          typography.caption,
                          { color: palette.textMuted, marginTop: 2 },
                        ]}
                      >
                        {toast.description}
                      </Text>
                    ) : null}
                  </View>
                </Pressable>
              </BlurView>
            </Animated.View>
          );
        })}
      </View>
    </ToastContext.Provider>
  );
};

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    top: 60,
    left: 12,
    right: 12,
    alignItems: 'stretch',
    zIndex: 9999,
  },
  toastWrap: {
    overflow: 'hidden',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  blur: {
    overflow: 'hidden',
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
});
