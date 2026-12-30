import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, View } from 'react-native';

import { ActionButton, ErrorMessage, Field, GradientButton, PingoIcon, Screen, SectionHeading, Surface, TextBlock } from '@/components/ui';
import { PrivateImage } from '@/components/private-image';
import { api } from '@/lib/api';
import { useSession } from '@/lib/session';
import { usePingoTheme } from '@/lib/theme';
import type { Capture, Reminder, Trip } from '@/lib/types';

type Filter = 'all' | Capture['kind'];
type SearchMode = 'keyword' | 'semantic';
const filters: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' }, { key: 'document', label: 'Documents' }, { key: 'screenshot', label: 'Photos' },
  { key: 'link', label: 'Links' }, { key: 'note', label: 'Notes' },
];

function MemoryCard({ item }: { item: Capture }) {
  const colors = usePingoTheme();
  const token = useSession((state) => state.token);
  const date = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(item.created_at));
  const icon = item.kind === 'document' ? 'document' : item.kind === 'screenshot' ? 'photo' : item.kind === 'link' ? 'link' : 'note';
  const tone = item.kind === 'note' ? { foreground: colors.gold, background: colors.goldSoft }
    : { foreground: colors.blue, background: colors.blueSoft };
  return (
    <Pressable style={({ pressed }) => [styles.memoryCard, pressed && { opacity: 0.88, transform: [{ scale: 0.99 }] }]} onPress={() => router.push(`/(app)/memory/${item.id}`)} accessibilityRole="button" accessibilityLabel={`Open ${item.title}`}>
      <Surface style={styles.memoryRow}>
        {item.attachment_url && item.kind === 'screenshot' ? <PrivateImage path={item.attachment_url} token={token} style={styles.preview} resizeMode="cover" />
          : <View style={[styles.preview, { backgroundColor: tone.background }]}>
            <View style={[styles.previewIcon, { backgroundColor: colors.surface }]}><PingoIcon name={icon} size={21} color={tone.foreground} /></View>
          </View>}
        <View style={styles.cardBody}>
          <TextBlock size="small" style={{ fontWeight: '600' }} numberOfLines={1}>{item.title}</TextBlock>
          <TextBlock size="small" color={colors.secondary} numberOfLines={1} style={{ marginTop: 2 }}>{item.summary || item.extracted_text || item.body || item.source_url || 'Saved to your memory'}</TextBlock>
          <TextBlock size="eyebrow" color={colors.secondary} style={{ marginTop: 5 }}>{date}</TextBlock>
        </View>
        <PingoIcon name="chevron" size={15} color={colors.secondary} />
      </Surface>
    </Pressable>
  );
}

function ReminderResult({ item }: { item: Reminder }) {
  const colors = usePingoTheme();
  const due = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(item.due_at));
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Open ${item.title}`} onPress={() => router.push(item.kind === 'payment' ? '/(app)/money' : '/(app)/life')}>
      <Surface style={styles.resultRow}>
        <View style={[styles.resultIcon, { backgroundColor: item.kind === 'payment' ? colors.goldSoft : colors.accentSoft }]}><PingoIcon name={item.kind === 'payment' ? 'receipt' : 'reminder'} size={19} color={item.kind === 'payment' ? colors.gold : colors.accent} /></View>
        <View style={{ flex: 1, gap: 4 }}><TextBlock style={{ fontWeight: '600' }}>{item.title}</TextBlock><TextBlock size="small" color={colors.secondary}>{item.kind} · {due}{item.note ? ` · ${item.note}` : ''}</TextBlock></View>
        <PingoIcon name="chevron" size={16} color={colors.secondary} />
      </Surface>
    </Pressable>
  );
}

function TripResult({ item }: { item: Trip }) {
  const colors = usePingoTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Open trip to ${item.destination}`} onPress={() => router.push({ pathname: '/(app)/trips/[id]', params: { id: item.id } })}>
      <Surface style={styles.resultRow}>
        <View style={[styles.resultIcon, { backgroundColor: colors.blueSoft }]}><PingoIcon name="flight" size={19} color={colors.blue} /></View>
        <View style={{ flex: 1, gap: 4 }}><TextBlock style={{ fontWeight: '600' }}>{item.title}</TextBlock><TextBlock size="small" color={colors.secondary}>{item.destination} · {new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: item.timezone }).format(new Date(item.starts_at))}</TextBlock></View>
        <PingoIcon name="chevron" size={16} color={colors.secondary} />
      </Surface>
    </Pressable>
  );
}

function MemoryContent({ initialSearch }: { initialSearch: string }) {
  const colors = usePingoTheme();
  const [search, setSearch] = useState(initialSearch);
  const [queryText, setQueryText] = useState(initialSearch.trim());
  const [filter, setFilter] = useState<Filter>('all');
  const [searchMode, setSearchMode] = useState<SearchMode>('keyword');
  useEffect(() => {
    const timer = setTimeout(() => setQueryText(search.trim()), 260);
    return () => clearTimeout(timer);
  }, [search]);
  const query = useQuery({
    queryKey: ['captures', 'global-search', searchMode, queryText],
    queryFn: async () => queryText
      ? searchMode === 'semantic' ? api.semanticSearch(queryText) : api.search(queryText)
      : { captures: await api.captures(), reminders: [] as Reminder[], trips: [] as Trip[] },
  });

  const captures = (query.data?.captures ?? []).filter((item) => filter === 'all' || item.kind === filter);
  const extraCount = (query.data?.reminders.length ?? 0) + (query.data?.trips.length ?? 0);
  const total = (query.data?.captures.length ?? 0) + extraCount;

  return (
    <Screen>
      <View style={styles.memoryHeader}>
        <Pressable onPress={() => router.push('/(app)')} accessibilityRole="button" accessibilityLabel="Go to Today" style={({ pressed }) => [styles.headerCircle, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && { opacity: 0.72 }]}>
          <PingoIcon name="back" size={19} color={colors.text} />
        </Pressable>
        <View style={{ flex: 1, minWidth: 0 }}>
          <TextBlock size="heading" style={{ fontWeight: '700' }}>Memory</TextBlock>
          <TextBlock size="small" color={colors.secondary}>Save what matters</TextBlock>
        </View>
        <Pressable onPress={() => router.push('/(app)/settings')} accessibilityRole="button" accessibilityLabel="Open PINGO settings" style={({ pressed }) => [styles.headerCircle, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && { opacity: 0.72 }]}>
          <PingoIcon name="settings" size={18} color={colors.secondary} />
        </Pressable>
      </View>

      <View style={[styles.memoryHero, { backgroundColor: colors.surfaceRaised, borderColor: colors.border }]}>
        <View pointerEvents="none" style={styles.memoryGlow} />
        <View style={styles.heroCopy}>
          <TextBlock size="heading" style={styles.heroTitle}>A good place</TextBlock>
          <TextBlock size="heading" color={colors.blue} style={styles.heroTitle}>to start</TextBlock>
          <TextBlock size="small" color={colors.secondary} style={{ marginTop: 8, maxWidth: 190 }}>Save a photo, document, link or note. Add a date when you’re ready.</TextBlock>
        </View>
        <Image source={require('../../../../assets/mascot/pingo-buddy-hero-transparent.png')} resizeMode="contain" accessible={false} style={styles.heroBuddy} />
      </View>

      <View style={[styles.capturePanel, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <PingoIcon name="cloud" size={29} color={colors.blue} />
        <TextBlock size="small" style={{ fontWeight: '700', marginTop: 2 }}>Add to your memory</TextBlock>
        <TextBlock size="small" color={colors.secondary} style={{ marginTop: -5 }}>Choose a photo, document, link or note.</TextBlock>
        <View style={styles.captureModeRow}>
          {([
            { label: 'Photo', type: 'screenshot', icon: 'photo' },
            { label: 'Document', type: 'document', icon: 'document' },
            { label: 'Link', type: 'link', icon: 'link' },
            { label: 'Note', type: 'note', icon: 'note' },
          ] as const).map((item) => (
            <Pressable
              key={item.type}
              onPress={() => router.push(`/capture?type=${item.type}`)}
              accessibilityRole="button"
              accessibilityLabel={`Add a ${item.label.toLowerCase()} to Memory`}
              style={({ pressed }) => [styles.captureMode, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }, pressed && { opacity: 0.75, transform: [{ scale: 0.98 }] }]}
            >
              <PingoIcon name={item.icon} size={19} color={colors.blue} />
              <TextBlock size="eyebrow" color={colors.text} numberOfLines={1} style={{ letterSpacing: 0 }}>{item.label}</TextBlock>
            </Pressable>
          ))}
        </View>
      </View>

      <GradientButton title="Save to Memory" onPress={() => router.push('/capture')} accessibilityLabel="Open the capture screen to save to Memory" />
      <View style={{ marginTop: 8, marginBottom: 15 }}><ActionButton title="Create a reminder" variant="secondary" icon="bell" onPress={() => router.push('/capture?type=reminder')} /></View>

      <Field label="Search your PINGO" value={search} onChangeText={setSearch} placeholder="A place, date, amount or detail…" left={<PingoIcon name="search" size={19} color={colors.blue} />} />

      <Field label="Search your PINGO" value={search} onChangeText={setSearch} placeholder="A place, date, amount or detail…" left={<PingoIcon name="search" size={19} color={colors.blue} />} />

      <View style={styles.modeRow} accessibilityRole="radiogroup" accessibilityLabel="Search method">
        {([{ key: 'keyword', label: 'Keyword' }, { key: 'semantic', label: 'Meaning' }] as const).map((item) => {
          const active = searchMode === item.key;
          return <Pressable key={item.key} onPress={() => setSearchMode(item.key)} accessibilityRole="radio" accessibilityState={{ checked: active }} style={[styles.modeChip, { borderColor: active ? colors.accent : colors.border, backgroundColor: active ? colors.accentSoft : colors.surface }]}>
            <TextBlock size="small" color={active ? colors.accent : colors.secondary} style={{ fontWeight: active ? '700' : '500' }}>{item.label}</TextBlock>
          </Pressable>;
        })}
      </View>
      {searchMode === 'semantic' ? <TextBlock size="small" color={colors.secondary} style={{ marginTop: -6, marginBottom: 11 }}>Meaning search uses the local model configured for your PINGO server.</TextBlock> : null}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {filters.map((item) => {
          const active = filter === item.key;
          return <Pressable key={item.key} onPress={() => setFilter(item.key)} accessibilityRole="button" accessibilityState={{ selected: active }} style={({ pressed }) => [styles.filterChip, { backgroundColor: active ? colors.blue : colors.surface, borderColor: active ? colors.blue : colors.border }, pressed && { opacity: 0.82, transform: [{ scale: 0.97 }] }]}>
            <TextBlock size="small" color={active ? colors.inverse : colors.secondary} style={{ fontWeight: active ? '700' : '500' }}>{item.label}</TextBlock>
          </Pressable>;
        })}
      </ScrollView>

      <View style={styles.savedHeading}>
        <TextBlock size="subheading" style={{ fontWeight: '600' }}>Your memories</TextBlock>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <TextBlock size="small" color={colors.secondary}>{queryText ? `${total} result${total === 1 ? '' : 's'} for “${queryText}”` : `${query.data?.captures.length ?? 0} saved item${query.data?.captures.length === 1 ? '' : 's'}`}</TextBlock>
        <Pressable onPress={() => router.push('/capture')} accessibilityRole="button" style={styles.addAction}><PingoIcon name="add" size={16} color={colors.accent} /><TextBlock size="small" color={colors.accent} style={{ fontWeight: '600' }}>Add</TextBlock></Pressable>
        </View>
      </View>

      {query.isLoading ? <Surface><TextBlock size="small" color={colors.secondary}>Finding your saved items…</TextBlock></Surface>
        : query.isError ? <><ErrorMessage message={query.error.message} /><View style={{ marginTop: 12 }}><ActionButton title="Try again" variant="secondary" onPress={() => query.refetch()} /></View></>
          : total ? <>
            {captures.length ? <View style={styles.grid}>{captures.map((item) => <MemoryCard key={item.id} item={item} />)}</View>
              : query.data?.captures.length ? <Surface style={{ marginBottom: 15 }}><TextBlock size="small" color={colors.secondary}>No {filter === 'screenshot' ? 'photos' : `${filter}s`} in this result. Try another category.</TextBlock></Surface> : null}
            {queryText && query.data?.reminders.length ? <><SectionHeading title="Reminders" style={{ marginTop: 17 }} /><View style={{ gap: 9 }}>{query.data.reminders.map((item) => <ReminderResult key={item.id} item={item} />)}</View></> : null}
            {queryText && query.data?.trips.length ? <><SectionHeading title="Trips" style={{ marginTop: 19 }} /><View style={{ gap: 9 }}>{query.data.trips.map((item) => <TripResult key={item.id} item={item} />)}</View></> : null}
          </> : <Surface style={styles.emptyState}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.accentSoft }]}><PingoIcon name="memory" size={23} color={colors.accent} /></View>
            <TextBlock size="subheading" style={{ fontWeight: '600', textAlign: 'center' }}>{queryText ? 'Nothing saved matches that search.' : 'Your memory starts here.'}</TextBlock>
            <TextBlock color={colors.secondary} style={{ textAlign: 'center' }}>{queryText ? 'Try another name, place, or word from your saved item.' : 'Save a screenshot, document, link, or note. PINGO keeps it together and searchable.'}</TextBlock>
            {!queryText ? <View style={{ width: '100%' }}><ActionButton title="Save your first memory" icon="add" onPress={() => router.push('/capture')} /></View> : null}
          </Surface>}
    </Screen>
  );
}

export default function MemoryScreen() {
  const params = useLocalSearchParams<{ q?: string | string[] }>();
  const initialSearch = Array.isArray(params.q) ? params.q[0] ?? '' : params.q ?? '';
  return <MemoryContent key={initialSearch} initialSearch={initialSearch} />;
}

const styles = {
  memoryHeader: { minHeight: 56, flexDirection: 'row' as const, alignItems: 'center' as const, gap: 11, marginBottom: 12 },
  headerCircle: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center' as const, justifyContent: 'center' as const },
  memoryHero: { minHeight: 158, borderRadius: 22, borderWidth: 1, padding: 15, justifyContent: 'center' as const, overflow: 'hidden' as const, marginBottom: 9 },
  memoryGlow: { position: 'absolute' as const, right: -20, top: -35, width: 190, height: 190, borderRadius: 95, backgroundColor: '#0C5B9E', opacity: 0.3 },
  heroCopy: { maxWidth: '62%' as const, zIndex: 1 },
  heroTitle: { fontSize: 24, lineHeight: 27, fontWeight: '700' as const, letterSpacing: -0.6 },
  heroBuddy: { position: 'absolute' as const, right: -9, bottom: -11, width: 166, height: 166 },
  capturePanel: { minHeight: 132, borderRadius: 22, borderWidth: 1, borderStyle: 'dashed' as const, padding: 11, alignItems: 'center' as const, justifyContent: 'center' as const, gap: 5, marginBottom: 9 },
  captureModeRow: { width: '100%' as const, flexDirection: 'row' as const, gap: 7, marginTop: 5 },
  captureMode: { flex: 1, minWidth: 0, minHeight: 52, borderRadius: 14, borderWidth: 1, alignItems: 'center' as const, justifyContent: 'center' as const, gap: 3, paddingHorizontal: 2 },
  filters: { gap: 8, paddingVertical: 16 },
  modeRow: { flexDirection: 'row' as const, gap: 8, marginTop: 10, marginBottom: 4 },
  modeChip: { minHeight: 38, borderRadius: 19, borderWidth: 1, paddingHorizontal: 13, alignItems: 'center' as const, justifyContent: 'center' as const },
  filterChip: { minHeight: 44, borderRadius: 22, borderWidth: 1, paddingHorizontal: 15, alignItems: 'center' as const, justifyContent: 'center' as const },
  savedHeading: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const, gap: 5, marginTop: 18, marginBottom: 12 },
  addAction: { minHeight: 44, paddingHorizontal: 6, flexDirection: 'row' as const, gap: 4, alignItems: 'center' as const },
  grid: { flexDirection: 'column' as const, gap: 8 },
  memoryCard: { width: '100%' as const },
  memoryRow: { minHeight: 78, padding: 8, borderRadius: 17, flexDirection: 'row' as const, alignItems: 'center' as const, gap: 11 },
  preview: { width: 100, height: 62, borderRadius: 12, alignItems: 'center' as const, justifyContent: 'center' as const, gap: 8 },
  previewIcon: { width: 37, height: 37, borderRadius: 13, alignItems: 'center' as const, justifyContent: 'center' as const },
  cardBody: { flex: 1, minWidth: 0, paddingVertical: 4 },
  resultRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 12 },
  resultIcon: { width: 43, height: 43, borderRadius: 14, alignItems: 'center' as const, justifyContent: 'center' as const },
  emptyState: { alignItems: 'center' as const, gap: 13, paddingVertical: 27, marginTop: 7 },
  emptyIcon: { width: 54, height: 54, borderRadius: 19, alignItems: 'center' as const, justifyContent: 'center' as const },
};
