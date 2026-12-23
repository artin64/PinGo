import { usePathname } from 'expo-router';
import { Pressable, View } from 'react-native';

import { PingoBuddy } from '@/components/pingo-buddy';
import { PingoIcon, TextBlock } from '@/components/ui';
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
  onCapture,
  onAsk,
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
  onCapture: () => void;
  onAsk: () => void;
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
        ? 'You have room to focus on what matters.'
        : `${attentionCount} ${attentionCount === 1 ? 'thing needs' : 'things need'} your attention.`;

  return (
    <View style={{ gap: 20 }}>
      <View style={styles.topRow}>
        <View style={styles.brand}>
          <View style={[styles.brandMark, { backgroundColor: colors.hero }]}><TextBlock color="#FFFFFF" style={styles.brandLetter}>P</TextBlock></View>
          <View>
            <TextBlock style={styles.brandName}>PINGO</TextBlock>
            <TextBlock size="eyebrow" color={colors.secondary} style={styles.tagline}>NEVER MISS WHAT MATTERS</TextBlock>
          </View>
        </View>
        <Pressable onPress={onSettings} accessibilityRole="button" accessibilityLabel="Account settings" style={({ pressed }) => [styles.profileButton, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && { opacity: 0.7 }]}>
          <View style={[styles.profileInitial, { backgroundColor: colors.blueSoft }]}><TextBlock size="small" color={colors.blue} style={{ fontWeight: '700' }}>{userInitial}</TextBlock></View>
          <PingoIcon name="settings" size={17} color={colors.secondary} />
        </Pressable>
      </View>

      <View style={[styles.briefCard, { backgroundColor: colors.surfaceRaised, borderColor: colors.border }]}>
        <View pointerEvents="none" style={[styles.glowLarge, { backgroundColor: colors.blueSoft }]} />
        <View pointerEvents="none" style={[styles.glowAccent, { backgroundColor: colors.accentSoft }]} />
        <View style={styles.buddyArt}>
          <PingoBuddy size={150} state={characterState} animate visible={pathname === '/' || pathname === '/index'} />
        </View>
        <View style={styles.todayLabel}>
          <View style={styles.liveDot} />
          <TextBlock size="eyebrow" color={colors.blue}>YOUR DAY, IN FOCUS</TextBlock>
        </View>
        <View style={styles.copy}>
          <TextBlock size="eyebrow" color={colors.secondary} style={styles.date}>{date.toUpperCase()}</TextBlock>
          <TextBlock size="title" color={colors.text} style={styles.greeting}>{greeting}{displayName ? `, ${displayName}.` : '.'}</TextBlock>
          <TextBlock size="small" color={colors.secondary} style={styles.summary}>{summary}</TextBlock>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statBlock}>
            <TextBlock size="eyebrow" color="#AEBFD1">NEEDS ATTENTION</TextBlock>
            <TextBlock style={styles.statNumber}>{loading || error ? '—' : String(attentionCount)}</TextBlock>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBlock}>
            <TextBlock size="eyebrow" color="#AEBFD1">COMING UP</TextBlock>
            <TextBlock style={styles.statNumber}>{loading || error ? '—' : String(upcomingCount)}</TextBlock>
          </View>
          <View style={{ flex: 1 }} />
          <View style={[styles.buddyStatus, { backgroundColor: colors.accentSoft }]}><TextBlock size="eyebrow" color={colors.accent}>BUDDY&apos;S HERE</TextBlock></View>
        </View>

        <View style={styles.actions}>
          <Pressable onPress={onAsk} accessibilityRole="button" style={({ pressed }) => [styles.askButton, { backgroundColor: colors.accentSolid }, pressed && { opacity: 0.82, transform: [{ scale: 0.985 }] }]}>
            <PingoIcon name="sparkles" size={17} color={colors.onAccent} />
            <TextBlock size="small" color={colors.onAccent} style={{ fontWeight: '700' }}>Ask PINGO</TextBlock>
            <PingoIcon name="arrow" size={15} color={colors.onAccent} />
          </Pressable>
          <Pressable onPress={onCapture} accessibilityRole="button" accessibilityLabel="Save a memory" style={({ pressed }) => [styles.captureButton, { borderColor: colors.border, backgroundColor: colors.surfaceMuted }, pressed && { opacity: 0.7 }]}>
            <PingoIcon name="add" size={20} color={colors.text} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = {
  topRow: { minHeight: 54, flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const },
  brand: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 10 },
  brandMark: { width: 42, height: 42, borderRadius: 14, alignItems: 'center' as const, justifyContent: 'center' as const },
  brandLetter: { fontSize: 27, lineHeight: 31, fontWeight: '800' as const, letterSpacing: -2 },
  brandName: { fontSize: 16, lineHeight: 19, fontWeight: '800' as const, letterSpacing: 2.6 },
  tagline: { fontSize: 9, lineHeight: 12, letterSpacing: 0.7, marginTop: 2 },
  profileButton: { minWidth: 72, minHeight: 46, borderRadius: 24, borderWidth: 1, paddingHorizontal: 6, flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'center' as const, gap: 8 },
  profileInitial: { width: 32, height: 32, borderRadius: 16, alignItems: 'center' as const, justifyContent: 'center' as const },
  briefCard: { minHeight: 336, borderRadius: 28, borderWidth: 1, padding: 20, overflow: 'hidden' as const, justifyContent: 'space-between' as const },
  glowLarge: { position: 'absolute' as const, width: 250, height: 250, borderRadius: 125, right: -98, top: -135, opacity: 0.72 },
  glowAccent: { position: 'absolute' as const, width: 138, height: 138, borderRadius: 69, right: 17, top: 38, opacity: 0.64 },
  buddyArt: { position: 'absolute' as const, right: 15, top: 38, width: 150, height: 150, borderRadius: 38, backgroundColor: '#FFFFFF', shadowColor: '#087E9E', shadowOpacity: 0.14, shadowRadius: 17, shadowOffset: { width: 0, height: 8 }, elevation: 5 },
  todayLabel: { minHeight: 20, flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#00B98A' },
  copy: { minHeight: 140, maxWidth: '61%', justifyContent: 'center' as const, paddingTop: 3 },
  date: { letterSpacing: 0.9, marginBottom: 8 },
  greeting: { fontSize: 28, lineHeight: 33, fontWeight: '700' as const, letterSpacing: -0.8 },
  summary: { marginTop: 8, maxWidth: 230 },
  statsRow: { minHeight: 65, marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(127,146,168,0.22)', flexDirection: 'row' as const, alignItems: 'center' as const, gap: 13 },
  statBlock: { minWidth: 74, gap: 3 },
  statNumber: { fontSize: 25, lineHeight: 30, fontWeight: '700' as const, letterSpacing: -0.5 },
  statDivider: { width: 1, height: 34, backgroundColor: 'rgba(127,146,168,0.25)' },
  buddyStatus: { minHeight: 30, flexDirection: 'row' as const, alignItems: 'center' as const, paddingHorizontal: 9, borderRadius: 15 },
  actions: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 9, marginTop: 13 },
  askButton: { minHeight: 47, borderRadius: 16, flex: 1, paddingHorizontal: 14, flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const },
  captureButton: { width: 47, height: 47, borderRadius: 16, borderWidth: 1, alignItems: 'center' as const, justifyContent: 'center' as const },
};
