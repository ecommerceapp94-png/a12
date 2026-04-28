import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../theme/ThemeProvider';

interface GradientBackgroundProps {
  colors?: [string, string];
  children?: React.ReactNode;
  variant?: 'A' | 'B' | 'C' | 'D' | 'E' | 'love' | 'premium';
  angle?: number;
}

export const GradientBackground: React.FC<GradientBackgroundProps> = ({
  colors,
  children,
  variant = 'A',
  angle = 135,
}) => {
  const { palette } = useTheme();
  const map: Record<string, [string, string]> = {
    A: palette.gradientA,
    B: palette.gradientB,
    C: palette.gradientC,
    D: palette.gradientD,
    E: palette.gradientE,
    love: palette.gradientLove,
    premium: palette.gradientPremium,
  };
  const c = colors ?? map[variant];
  const rad = (angle * Math.PI) / 180;
  const x0 = 0.5 - Math.cos(rad) / 2;
  const y0 = 0.5 - Math.sin(rad) / 2;
  const x1 = 0.5 + Math.cos(rad) / 2;
  const y1 = 0.5 + Math.sin(rad) / 2;

  return (
    <View style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={c}
        start={{ x: x0, y: y0 }}
        end={{ x: x1, y: y1 }}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
};
