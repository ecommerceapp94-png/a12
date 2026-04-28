import React from 'react';
import { Platform, StyleSheet, View, ViewStyle, StyleProp } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../theme/ThemeProvider';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  padding?: number;
  intensity?: number;
  tintOverride?: [string, string];
  borderless?: boolean;
  radiusOverride?: number;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  padding,
  intensity,
  tintOverride,
  borderless,
  radiusOverride,
}) => {
  const { palette, spacing, radius, resolved } = useTheme();
  const pad = padding ?? spacing.lg;
  const r = radiusOverride ?? radius.lg;
  const tint: [string, string] = tintOverride ?? [
    resolved === 'dark' ? 'rgba(60, 40, 90, 0.35)' : 'rgba(255, 255, 255, 0.75)',
    resolved === 'dark' ? 'rgba(30, 20, 50, 0.15)' : 'rgba(255, 255, 255, 0.35)',
  ];

  return (
    <View
      style={[
        {
          borderRadius: r,
          overflow: 'hidden',
          borderWidth: borderless ? 0 : 1,
          borderColor: palette.glassBorder,
        },
        styles.shadow,
        style,
      ]}
    >
      <BlurView
        intensity={intensity ?? (Platform.OS === 'android' ? 40 : 60)}
        tint={resolved}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={tint}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={{ padding: pad }}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  shadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
});
