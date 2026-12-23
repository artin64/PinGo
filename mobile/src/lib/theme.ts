import { useColorScheme } from 'react-native';

const palettes = {
  light: {
    mode: 'light' as const,
    isDark: false,
    background: '#F4F8FC',
    surface: '#FFFFFF',
    surfaceMuted: '#EEF4F9',
    surfaceRaised: '#FFFFFF',
    text: '#122642',
    secondary: '#5D7088',
    border: '#E2EAF2',
    accent: '#087E9E',
    accentSolid: '#35D9EF',
    accentSoft: '#DEF8FC',
    blue: '#256FB8',
    blueSoft: '#E5F1FF',
    gold: '#94600A',
    goldSoft: '#FFF3D8',
    success: '#087A5B',
    warning: '#98610A',
    warningSoft: '#FFF2D7',
    danger: '#AD3742',
    dangerSoft: '#FDE9EA',
    inverse: '#FFFFFF',
    onAccent: '#06283B',
    hero: '#07111F',
    heroRaised: '#0B1728',
    heroText: '#FFFFFF',
    heroMuted: '#D8E4F0',
  },
  dark: {
    mode: 'dark' as const,
    isDark: true,
    background: '#071321',
    surface: '#102237',
    surfaceMuted: '#172B43',
    surfaceRaised: '#14283E',
    text: '#F2F7FD',
    secondary: '#AAB9CB',
    border: '#293F58',
    accent: '#7AE9F4',
    accentSolid: '#35CFE4',
    accentSoft: '#153B49',
    blue: '#75BFFF',
    blueSoft: '#173651',
    gold: '#FFD276',
    goldSoft: '#49391D',
    success: '#57DDAA',
    warning: '#F2C36E',
    warningSoft: '#42361D',
    danger: '#FF9296',
    dangerSoft: '#482B31',
    inverse: '#071321',
    onAccent: '#06283B',
    hero: '#071728',
    heroRaised: '#142D46',
    heroText: '#FFFFFF',
    heroMuted: '#C9D7E7',
  },
};

export function usePingoTheme() {
  const scheme = useColorScheme();
  return palettes[scheme === 'dark' ? 'dark' : 'light'];
}

export type PingoColors = ReturnType<typeof usePingoTheme>;
