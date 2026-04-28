// Color tokens for light and dark modes.
// Keep the shape identical between both palettes so consumers can swap freely.

export interface Palette {
  background: string;
  backgroundAlt: string;
  surface: string;
  surfaceAlt: string;
  surfaceElevated: string;
  glass: string;
  glassBorder: string;

  primary: string;
  primaryAlt: string;
  secondary: string;
  tertiary: string;
  accent: string;
  accentAlt: string;

  text: string;
  textMuted: string;
  textFaint: string;
  textOnPrimary: string;

  like: string;
  pass: string;
  superlike: string;
  boost: string;

  success: string;
  warning: string;
  danger: string;
  info: string;

  shadowLight: string;
  shadowDark: string;

  gradientA: [string, string];
  gradientB: [string, string];
  gradientC: [string, string];
  gradientD: [string, string];
  gradientE: [string, string];
  gradientLove: [string, string];
  gradientPremium: [string, string];
}

export const lightPalette: Palette = {
  background: '#fbf7ff',
  backgroundAlt: '#f1ecff',
  surface: '#ffffff',
  surfaceAlt: '#f7f3ff',
  surfaceElevated: '#ffffff',
  glass: 'rgba(255, 255, 255, 0.55)',
  glassBorder: 'rgba(255, 255, 255, 0.9)',

  primary: '#ff5a7e',
  primaryAlt: '#ff88a8',
  secondary: '#7c5cff',
  tertiary: '#00c2ff',
  accent: '#ffb347',
  accentAlt: '#ff7eb3',

  text: '#17121f',
  textMuted: '#5d5566',
  textFaint: '#9a8fa8',
  textOnPrimary: '#ffffff',

  like: '#00d084',
  pass: '#ff4d6d',
  superlike: '#00aaff',
  boost: '#a159ff',

  success: '#00c48c',
  warning: '#ffb547',
  danger: '#ff4757',
  info: '#2196f3',

  shadowLight: 'rgba(255, 255, 255, 0.95)',
  shadowDark: 'rgba(180, 170, 210, 0.35)',

  gradientA: ['#ff5a7e', '#ffb347'],
  gradientB: ['#7c5cff', '#ff5a7e'],
  gradientC: ['#00c2ff', '#7c5cff'],
  gradientD: ['#ff7eb3', '#ff758c'],
  gradientE: ['#f6d365', '#fda085'],
  gradientLove: ['#ff0099', '#ff5e62'],
  gradientPremium: ['#fbc2eb', '#a18cd1'],
};

export const darkPalette: Palette = {
  background: '#0b0714',
  backgroundAlt: '#110d1f',
  surface: '#1a1425',
  surfaceAlt: '#221833',
  surfaceElevated: '#241a38',
  glass: 'rgba(30, 20, 50, 0.45)',
  glassBorder: 'rgba(255, 255, 255, 0.08)',

  primary: '#ff5a7e',
  primaryAlt: '#ff88a8',
  secondary: '#9f7bff',
  tertiary: '#5ddbff',
  accent: '#ffb347',
  accentAlt: '#ff7eb3',

  text: '#f5f1ff',
  textMuted: '#b5aac8',
  textFaint: '#7a708a',
  textOnPrimary: '#ffffff',

  like: '#00e39a',
  pass: '#ff5577',
  superlike: '#3dbaff',
  boost: '#b576ff',

  success: '#1dd1a1',
  warning: '#ffb547',
  danger: '#ff4757',
  info: '#3dbaff',

  shadowLight: 'rgba(60, 40, 90, 0.25)',
  shadowDark: 'rgba(0, 0, 0, 0.55)',

  gradientA: ['#ff5a7e', '#ffb347'],
  gradientB: ['#9f7bff', '#ff5a7e'],
  gradientC: ['#5ddbff', '#9f7bff'],
  gradientD: ['#ff7eb3', '#ff5e62'],
  gradientE: ['#f6d365', '#fda085'],
  gradientLove: ['#ff0099', '#ff5e62'],
  gradientPremium: ['#c471f5', '#fa71cd'],
};
