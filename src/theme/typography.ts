import { Platform, TextStyle } from 'react-native';

const sansSerif = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: 'System',
});

const display = Platform.select({
  ios: 'System',
  android: 'sans-serif-condensed',
  default: 'System',
});

export const typography = {
  displayLarge: {
    fontFamily: display,
    fontSize: 42,
    lineHeight: 48,
    fontWeight: '800',
    letterSpacing: -0.6,
  } as TextStyle,
  displayMedium: {
    fontFamily: display,
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '800',
    letterSpacing: -0.4,
  } as TextStyle,
  h1: {
    fontFamily: sansSerif,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
    letterSpacing: -0.3,
  } as TextStyle,
  h2: {
    fontFamily: sansSerif,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
  } as TextStyle,
  h3: {
    fontFamily: sansSerif,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
  } as TextStyle,
  body: {
    fontFamily: sansSerif,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
  } as TextStyle,
  bodyStrong: {
    fontFamily: sansSerif,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600',
  } as TextStyle,
  caption: {
    fontFamily: sansSerif,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  } as TextStyle,
  overline: {
    fontFamily: sansSerif,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  } as TextStyle,
  button: {
    fontFamily: sansSerif,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
    letterSpacing: 0.2,
  } as TextStyle,
};

export type TypographyKey = keyof typeof typography;
