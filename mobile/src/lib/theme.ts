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
    background: '#070A13',
    surface: '#101827',
    surfaceMuted: '#151F31',
    surfaceRaised: '#121D2E',
    text: '#F7FAFF',
    secondary: '#AAB9D0',
    border: '#2A374D',
    accent: '#53E8FF',
    accentSolid: '#43D9F4',
    accentSoft: '#103448',
    blue: '#54BFFF',
    blueSoft: '#102C49',
    gold: '#FFD278',
    goldSoft: '#372D23',
    success: '#3DE2BB',
    warning: '#F5C56F',
    warningSoft: '#39301F',
    danger: '#FF929F',
    dangerSoft: '#402630',
    inverse: '#071321',
    onAccent: '#06283B',
    hero: '#080F1D',
    heroRaised: '#14253C',
    heroText: '#FFFFFF',
    heroMuted: '#C9D7E7',
  },
};

export function usePingoTheme() {
  const scheme = useColorScheme();
  return palettes[scheme === 'dark' ? 'dark' : 'light'];
}

export type PingoColors = ReturnType<typeof usePingoTheme>;
