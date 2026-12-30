import { usePathname } from 'expo-router';
import { Pressable, View } from 'react-native';

import { PingoBuddy } from '@/components/pingo-buddy';
import { PingoMark } from '@/components/pingo-mark';
import { PingoIcon, Surface, TextBlock } from '@/components/ui';
import type { BuddyState } from '@/features/buddy/buddy.types';
import { usePingoTheme } from '@/lib/theme';

export function DailyBrief({
  date,
  greeting,
  displayName,
  userInitial,
  attentionCount,
  upcomingCount,
  buddyState,
  loading,
  error,
  onSettings,
}: {
  date: string;
  greeting: string;
  displayName: string;
  userInitial: string;
  attentionCount: number;
  upcomingCount: number;
  buddyState: BuddyState;
  loading: boolean;
  error: boolean;
  onSettings: () => void;
}) {
  const colors = usePingoTheme();
  const pathname = usePathname();
  const characterState = buddyState === 'IDLE' ? 'GREETING' : buddyState;
  const summary = error
    ? 'Your overview could not load. You can retry below.'
    : loading
      ? 'Checking your saved plans…'
      : attentionCount === 0
        ? 'Let’s make today productive ✨'
        : `${attentionCount} ${attentionCount === 1 ? 'thing needs' : 'things need'} your attention.`;

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.brand}>
          <PingoMark size={47} />
          <View>
            <TextBlock style={styles.brandName}>PINGO</TextBlock>
            <TextBlock size="eyebrow" color={colors.secondary} style={styles.tagline}>Never miss what matters</TextBlock>
          </View>
        </View>
        <Pressable
          onPress={onSettings}
          accessibilityRole="button"
          accessibilityLabel="Account and app settings"
          style={({ pressed }) => [styles.profileButton, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && { opacity: 0.7 }]}
        >
          <View style={[styles.profileInitial, { backgroundColor: colors.blueSoft }]}>
            <TextBlock size="small" color={colors.blue} style={{ fontWeight: '700' }}>{userInitial}</TextBlock>
          </View>
          <PingoIcon name="chevron" size={14} color={colors.secondary} />
        </Pressable>
      </View>

      <View style={[styles.briefCard, { backgroundColor: colors.surfaceRaised, borderColor: colors.border }]}>
        <View pointerEvents="none" style={styles.cardGlow} />
        <View style={styles.todayLabel}>
          <View style={styles.liveDot} />
          <TextBlock size="eyebrow" color={colors.text}>{greeting}</TextBlock>
        </View>
        <View style={styles.copy}>
          <TextBlock size="title" color={colors.text} numberOfLines={2} style={styles.greeting}>
            {displayName ? `${displayName}.` : 'Your day.'}
          </TextBlock>
          <TextBlock size="small" color={colors.secondary} numberOfLines={2} style={styles.summary}>{summary}</TextBlock>
          <TextBlock size="eyebrow" color={colors.blue} style={styles.date}>{date}</TextBlock>
        </View>
        <View pointerEvents="none" style={styles.buddyArt}>
          <PingoBuddy size={154} state={characterState} animate visible={pathname === '/' || pathname === '/index'} />
        </View>
      </View>

      <View style={styles.statsRow}>
        <Surface style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: colors.blueSoft }]}><PingoIcon name="reminder" size={19} color={colors.blue} /></View>
          <View style={styles.statCopy}>
            <TextBlock size="eyebrow" color={colors.secondary} numberOfLines={1}>NEEDS ATTENTION</TextBlock>
            <TextBlock style={styles.statNumber}>{loading || error ? '—' : String(attentionCount)}</TextBlock>
          </View>
          <PingoIcon name="chevron" size={15} color={colors.secondary} />
        </Surface>
        <Surface style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: colors.accentSoft }]}><PingoIcon name="clock" size={19} color={colors.accent} /></View>
          <View style={styles.statCopy}>
            <TextBlock size="eyebrow" color={colors.secondary} numberOfLines={1}>COMING UP</TextBlock>
            <TextBlock style={styles.statNumber}>{loading || error ? '—' : String(upcomingCount)}</TextBlock>
          </View>
          <PingoIcon name="chevron" size={15} color={colors.secondary} />
        </Surface>
      </View>
    </View>
  );
}

const styles = {
  container: { gap: 13 },
  topRow: { minHeight: 52, flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const },
  brand: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 9 },
  brandName: { fontSize: 17, lineHeight: 21, fontWeight: '800' as const, letterSpacing: 2.2 },
  tagline: { fontSize: 10, lineHeight: 13, letterSpacing: 0.15, marginTop: 1 },
  profileButton: { minWidth: 59, minHeight: 46, borderRadius: 25, borderWidth: 1, paddingHorizontal: 6, flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const, gap: 4 },
  profileInitial: { width: 32, height: 32, borderRadius: 16, alignItems: 'center' as const, justifyContent: 'center' as const },
  briefCard: { minHeight: 154, borderRadius: 24, borderWidth: 1, padding: 16, overflow: 'hidden' as const, justifyContent: 'space-between' as const },
  cardGlow: { position: 'absolute' as const, width: 200, height: 200, borderRadius: 100, right: -28, top: -62, backgroundColor: '#0B4F8C', opacity: 0.35 },
  todayLabel: { minHeight: 22, flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8 },
  liveDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#28E0BE' },
  copy: { maxWidth: '64%' as const, justifyContent: 'center' as const, paddingTop: 4 },
  greeting: { fontSize: 24, lineHeight: 28, fontWeight: '700' as const, letterSpacing: -0.6 },
  summary: { marginTop: 5, fontSize: 12, lineHeight: 16 },
  date: { marginTop: 7, fontSize: 9, letterSpacing: 0.55 },
  buddyArt: { position: 'absolute' as const, right: -2, bottom: -15, width: 156, height: 156, alignItems: 'center' as const, justifyContent: 'center' as const },
  statsRow: { flexDirection: 'row' as const, gap: 9 },
  statCard: { flex: 1, minWidth: 0, minHeight: 74, padding: 10, borderRadius: 17, flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8 },
  statIcon: { width: 31, height: 31, borderRadius: 11, alignItems: 'center' as const, justifyContent: 'center' as const },
  statCopy: { flex: 1, minWidth: 0, gap: 1 },
  statNumber: { fontSize: 23, lineHeight: 26, fontWeight: '700' as const, letterSpacing: -0.4 },
};
