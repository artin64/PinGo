import { router, usePathname } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, TextInput, View } from 'react-native';

import { PingoBuddy, type PingoBuddyMood } from '@/components/pingo-buddy';
import { BackButton, ErrorMessage, PingoIcon, Screen, Surface, TextBlock } from '@/components/ui';
import { api } from '@/lib/api';
import { usePingoTheme, type PingoColors } from '@/lib/theme';
import { userFacingError } from '@/lib/user-facing-error';
import type { AgentSource } from '@/lib/types';

type ConversationLine = { id: string; role: 'user' | 'assistant'; text: string; sources?: AgentSource[]; buddyMood?: PingoBuddyMood };

const suggestions = [
  { label: 'What needs attention today?', icon: 'clock' as const },
  { label: 'Show my upcoming payments', icon: 'receipt' as const },
  { label: 'Find my hotel booking', icon: 'search' as const },
];

function EmptyPrompt({ colors, onAsk }: { colors: PingoColors; onAsk: (text: string) => void }) {
  return (
    <View style={{ gap: 11, paddingTop: 23, paddingBottom: 18 }}>
      <TextBlock size="eyebrow" color={colors.secondary} style={{ letterSpacing: 1.2, marginBottom: 2 }}>TRY ASKING</TextBlock>
      {suggestions.map((item) => (
        <Pressable key={item.label} accessibilityRole="button" onPress={() => onAsk(item.label)} style={({ pressed }) => [styles.suggestion, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && { opacity: 0.7, transform: [{ scale: 0.99 }] }]}>
          <View style={[styles.suggestionIcon, { backgroundColor: colors.blueSoft }]}><PingoIcon name={item.icon} size={17} color={colors.blue} /></View>
          <TextBlock size="small" style={{ flex: 1, fontWeight: '600' }}>{item.label}</TextBlock>
          <PingoIcon name="arrow" size={15} color={colors.secondary} />
        </Pressable>
      ))}
    </View>
  );
}

export default function AgentScreen() {
  const colors = usePingoTheme();
  const pathname = usePathname();
  const [message, setMessage] = useState('');
  const [lines, setLines] = useState<ConversationLine[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messageSequence = useRef(0);
  const list = useRef<FlatList<ConversationLine>>(null);

  useEffect(() => {
    if (!lines.length) return;
    requestAnimationFrame(() => list.current?.scrollToEnd({ animated: true }));
  }, [busy, lines.length]);

  async function ask(text: string) {
    const clean = text.trim();
    if (!clean || busy) return;
    const lineId = `message-${messageSequence.current++}`;
    setLines((current) => [...current, { id: `${lineId}-you`, role: 'user', text: clean }]);
    setMessage('');
    setBusy(true);
    setError(null);
    try {
      const result = await api.askAgent(clean);
      setLines((current) => [...current, {
        id: `${lineId}-pingo`,
        role: 'assistant',
        text: result.message,
        sources: result.sources,
        buddyMood: result.state === 'unsupported' ? 'needsAttention' : 'success',
      }]);
    } catch (cause) {
      setLines((current) => current.filter((line) => line.id !== `${lineId}-you`));
      setMessage(clean);
      setError(userFacingError(cause, 'PINGO could not reach your saved information. Try again.'));
    } finally {
      setBusy(false);
    }
  }

  function openSource(source: AgentSource) {
    if (source.type === 'capture') router.push(`/(app)/memory/${source.id}`);
    else if (source.type === 'reminder') router.push({ pathname: '/(app)/reminders/[id]', params: { id: source.id } });
    else router.push({ pathname: '/(app)/trips/[id]', params: { id: source.id } });
  }

  const renderLine = ({ item: line }: { item: ConversationLine }) => (
    <View style={line.role === 'user' ? styles.userLine : styles.assistantLine}>
      {line.role === 'assistant' ? <PingoBuddy size={36} mood={line.buddyMood || 'idle'} animate={false} /> : null}
      <View style={{ flex: 1, gap: 9 }}>
        <View style={[styles.messageBubble, line.role === 'user'
          ? { alignSelf: 'flex-end', backgroundColor: colors.blue, borderBottomRightRadius: 6 }
          : { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderBottomLeftRadius: 6 }]}>
          <TextBlock size="small" color={line.role === 'user' ? '#FFFFFF' : colors.text}>{line.text}</TextBlock>
        </View>
        {line.sources?.length ? <View style={{ gap: 7 }}>
          <TextBlock size="eyebrow" color={colors.secondary}>FROM YOUR SAVED PINGO DATA</TextBlock>
          {line.sources.map((source) => (
            <Pressable key={`${source.type}-${source.id}`} onPress={() => openSource(source)} accessibilityRole="button" style={({ pressed }) => [styles.sourceRow, { backgroundColor: colors.surfaceRaised, borderColor: colors.border }, pressed && { opacity: 0.75 }]}>
              <View style={[styles.sourceIcon, { backgroundColor: source.type === 'reminder' ? colors.goldSoft : source.type === 'trip' ? colors.blueSoft : colors.accentSoft }]}>
                <PingoIcon name={source.type === 'reminder' ? 'reminder' : source.type === 'trip' ? 'flight' : 'memory'} size={15} color={source.type === 'reminder' ? colors.gold : source.type === 'trip' ? colors.blue : colors.accent} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <TextBlock size="small" style={{ fontWeight: '600' }} numberOfLines={1}>{source.title}</TextBlock>
                <TextBlock size="eyebrow" color={colors.secondary} numberOfLines={1}>{source.detail}</TextBlock>
              </View>
              <PingoIcon name="chevron" size={14} color={colors.secondary} />
            </Pressable>
          ))}
        </View> : null}
      </View>
    </View>
  );

  return (
    <Screen scroll={false} contentStyle={styles.screen}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 12 : 0}>
        <BackButton title="Today" onPress={() => router.back()} />
        <View style={styles.heading}>
          <PingoBuddy size={72} mood={busy ? 'thinking' : error ? 'error' : lines.at(-1)?.buddyMood || 'idle'} animate visible={pathname === '/agent'} />
          <View style={{ flex: 1 }}>
            <TextBlock size="title" style={{ fontSize: 27, lineHeight: 33, fontWeight: '700' }}>Ask PINGO</TextBlock>
            <TextBlock size="small" color={colors.secondary}>Your saved life, one clear answer.</TextBlock>
          </View>
        </View>

        <Surface style={styles.trustNote}>
          <PingoIcon name="security" size={17} color={colors.accent} />
          <TextBlock size="small" color={colors.secondary} style={{ flex: 1 }}>PINGO checks your own memories and plans. It only reads in this first version.</TextBlock>
        </Surface>

        <FlatList
          ref={list}
          data={lines}
          renderItem={renderLine}
          keyExtractor={(line) => line.id}
          ListEmptyComponent={<EmptyPrompt colors={colors} onAsk={(text) => { void ask(text); }} />}
          contentContainerStyle={styles.transcript}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={busy ? <View style={styles.thinking}><View style={[styles.thinkingDot, { backgroundColor: colors.accent }]} /><TextBlock size="small" color={colors.secondary}>Checking your PINGO records…</TextBlock></View> : undefined}
        />

        <View style={styles.composerDock}>
          <ErrorMessage message={error} />
          <View style={[styles.composer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <TextInput
              value={message}
              onChangeText={setMessage}
              onSubmitEditing={() => void ask(message)}
              placeholder="Ask about something you saved…"
              placeholderTextColor={colors.secondary}
              returnKeyType="send"
              blurOnSubmit
              editable={!busy}
              maxLength={1000}
              accessibilityLabel="Ask PINGO about saved information"
              style={[styles.input, { color: colors.text }]}
            />
            <Pressable accessibilityRole="button" accessibilityLabel="Send to PINGO" accessibilityState={{ disabled: busy || !message.trim() }} disabled={busy || !message.trim()} onPress={() => void ask(message)} style={({ pressed }) => [styles.sendButton, { backgroundColor: colors.accentSolid }, (!message.trim() || busy) && { opacity: 0.42 }, pressed && { transform: [{ scale: 0.94 }] }]}>
              <PingoIcon name="arrow" size={18} color={colors.onAccent} />
            </Pressable>
          </View>
          <TextBlock size="eyebrow" color={colors.secondary} style={{ textAlign: 'center', marginTop: 8 }}>ANSWERS COME FROM YOUR SAVED RECORDS</TextBlock>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = {
  screen: { flex: 1, paddingBottom: 8 },
  heading: { marginTop: 5, marginBottom: 13, flexDirection: 'row' as const, alignItems: 'center' as const, gap: 11 },
  trustNote: { flexDirection: 'row' as const, gap: 10, alignItems: 'center' as const, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 16 },
  transcript: { flexGrow: 1, gap: 15, paddingBottom: 13 },
  suggestion: { minHeight: 60, borderRadius: 17, borderWidth: 1, paddingHorizontal: 12, flexDirection: 'row' as const, alignItems: 'center' as const, gap: 11 },
  suggestionIcon: { width: 34, height: 34, borderRadius: 12, alignItems: 'center' as const, justifyContent: 'center' as const },
  userLine: { flexDirection: 'row' as const, justifyContent: 'flex-end' as const },
  assistantLine: { flexDirection: 'row' as const, alignItems: 'flex-start' as const, gap: 8 },
  messageBubble: { maxWidth: '91%' as const, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 11, alignSelf: 'flex-start' as const },
  sourceRow: { minHeight: 55, borderWidth: 1, borderRadius: 16, paddingHorizontal: 10, flexDirection: 'row' as const, alignItems: 'center' as const, gap: 9 },
  sourceIcon: { width: 31, height: 31, borderRadius: 11, alignItems: 'center' as const, justifyContent: 'center' as const },
  thinking: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8, paddingLeft: 43, paddingTop: 12 },
  thinkingDot: { width: 7, height: 7, borderRadius: 4 },
  composerDock: { paddingTop: 6 },
  composer: { flexDirection: 'row' as const, alignItems: 'center' as const, borderWidth: 1, borderRadius: 19, paddingLeft: 15, paddingRight: 6, minHeight: 58 },
  input: { flex: 1, fontSize: 16, lineHeight: 22, paddingVertical: 13, minWidth: 0 },
  sendButton: { width: 44, height: 44, borderRadius: 15, alignItems: 'center' as const, justifyContent: 'center' as const },
};
