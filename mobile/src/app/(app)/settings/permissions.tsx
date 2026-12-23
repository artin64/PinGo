import { useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useIsFocused } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as Notifications from 'expo-notifications';
import { useState } from 'react';
import { Linking, Platform, Pressable, View } from 'react-native';

import { ActionButton, BackButton, ErrorMessage, PingoIcon, Screen, Surface, TextBlock, type PingoIconName } from '@/components/ui';
import { api } from '@/lib/api';
import { usePingoTheme } from '@/lib/theme';
import { disableDeviceNotifications, enableDeviceNotifications, readNotificationMode, syncReminderNotifications, type NotificationMode } from '@/lib/notifications';

type PermissionState = 'granted' | 'denied' | 'undetermined' | 'system_picker' | 'unavailable';
type PermissionRow = { title: string; detail: string; icon: PingoIconName; state: PermissionState; action?: string; onPress?: () => void | Promise<void>; showAction: boolean };
type PermissionSnapshot = {
  camera: PermissionState;
  cameraCanAskAgain: boolean;
  notifications: PermissionState;
  notificationsCanAskAgain: boolean;
  notificationMode: NotificationMode;
};

function permissionLabel(state: PermissionState) {
  if (state === 'granted') return 'Allowed';
  if (state === 'denied') return 'Off in device settings';
  if (state === 'undetermined') return 'Not requested';
  if (state === 'system_picker') return 'Scoped system access';
  return 'Not available on this platform';
}

async function readPermissionSnapshot(): Promise<PermissionSnapshot> {
  if (Platform.OS === 'web') {
    return { camera: 'unavailable', cameraCanAskAgain: false, notifications: 'unavailable', notificationsCanAskAgain: false, notificationMode: 'unsupported' };
  }
  const [cameraPermission, notificationPermission, notificationMode] = await Promise.all([
    ImagePicker.getCameraPermissionsAsync(),
    Notifications.getPermissionsAsync(),
    readNotificationMode(),
  ]);
  return {
    camera: cameraPermission.granted ? 'granted' : cameraPermission.status === 'undetermined' ? 'undetermined' : 'denied',
    cameraCanAskAgain: cameraPermission.canAskAgain,
    notifications: notificationPermission.granted ? 'granted' : notificationPermission.status === 'undetermined' ? 'undetermined' : 'denied',
    notificationsCanAskAgain: notificationPermission.canAskAgain,
    notificationMode,
  };
}

export default function PermissionCenterScreen() {
  const colors = usePingoTheme();
  const isFocused = useIsFocused();
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const permissionQuery = useQuery({
    queryKey: ['permission-center', Platform.OS],
    queryFn: readPermissionSnapshot,
    enabled: isFocused,
    staleTime: 0,
    refetchOnMount: 'always',
    retry: 1,
  });
  const snapshot = permissionQuery.data;
  const camera = snapshot?.camera ?? (Platform.OS === 'web' ? 'unavailable' : 'undetermined');
  const cameraCanAskAgain = snapshot?.cameraCanAskAgain ?? true;
  const notifications = snapshot?.notifications ?? (Platform.OS === 'web' ? 'unavailable' : 'undetermined');
  const notificationMode = snapshot?.notificationMode ?? (Platform.OS === 'web' ? 'unsupported' : 'off');
  const notificationsGranted = notifications === 'granted';
  const notificationsActive = notificationMode !== 'off' && notificationMode !== 'unsupported' && notificationsGranted;
  const notificationsNeedSettings = notifications === 'denied' && !snapshot?.notificationsCanAskAgain;

  async function requestCamera() {
    setBusy(true);
    setActionError(null);
    try {
      await ImagePicker.requestCameraPermissionsAsync();
      await client.invalidateQueries({ queryKey: ['permission-center', Platform.OS] });
    } catch {
      setActionError('Camera access could not be updated. Check your device settings.');
    } finally {
      setBusy(false);
    }
  }

  async function toggleNotifications() {
    setBusy(true);
    setActionError(null);
    try {
      if (notificationsActive) {
        await disableDeviceNotifications();
      } else {
        const mode = await enableDeviceNotifications();
        if (mode === 'local') await syncReminderNotifications(await api.reminders());
        if (mode === 'off') setActionError('Notification access is off. You can enable it in device settings.');
      }
      await client.invalidateQueries({ queryKey: ['permission-center', Platform.OS] });
    } catch {
      setActionError('Notification settings could not be updated. Try again or use device settings.');
    } finally {
      setBusy(false);
    }
  }

  const cameraAction = camera === 'denied' && !cameraCanAskAgain
    ? { action: 'Open device settings', onPress: () => Linking.openSettings() }
    : { action: 'Allow camera', onPress: requestCamera };
  const notificationAction = notificationsNeedSettings
    ? { action: 'Open device settings', onPress: () => Linking.openSettings() }
    : { action: notificationsActive ? 'Turn off notifications' : 'Allow notifications', onPress: toggleNotifications };
  const notificationDetail = notificationMode !== 'off' && !notificationsGranted
    ? 'Notification access is off in system settings. PINGO cannot deliver alerts until it is restored.'
    : notificationMode === 'push'
      ? 'Push is registered on this device; delivery also depends on Apple/Google credentials and network access.'
      : notificationMode === 'local'
        ? 'This device schedules up to 56 upcoming reminders locally.'
        : 'Reminders stay saved in PINGO. Turn on notifications to receive device alerts.';

  const rows: PermissionRow[] = [
    { title: 'Camera', detail: 'Only used when you choose to take a photo in Add.', icon: 'photo', state: camera, ...cameraAction, showAction: camera !== 'granted' && camera !== 'unavailable' },
    { title: 'Notifications', detail: notificationDetail, icon: 'bell', state: notifications, ...notificationAction, showAction: notifications !== 'unavailable' },
    { title: 'Photos and files', detail: 'Selected through the system photo and document pickers; PINGO does not request broad library access.', icon: 'document', state: 'system_picker', showAction: false },
    { title: 'Contacts, calendar and location', detail: 'These connections are not enabled in this version. PINGO does not request access to them.', icon: 'person', state: 'unavailable', showAction: false },
    { title: 'Microphone', detail: 'Voice interaction is not enabled in this version, so the microphone is not requested.', icon: 'sparkles', state: 'unavailable', showAction: false },
  ];

  return (
    <Screen>
      <BackButton title="Your account" onPress={() => router.back()} />
      <TextBlock size="eyebrow" color={colors.blue}>CONTROL YOUR ACCESS</TextBlock>
      <TextBlock size="title" style={{ fontWeight: '700', marginTop: 6 }}>Permission Center</TextBlock>
      <TextBlock size="small" color={colors.secondary} style={{ marginTop: 7, marginBottom: 18 }}>PINGO asks only when a feature needs access. You can change phone permissions any time in system settings.</TextBlock>

      {permissionQuery.isLoading ? <Surface><TextBlock size="small" color={colors.secondary}>Checking this device’s permissions…</TextBlock></Surface> : <View style={{ gap: 10 }}>
        {rows.map((row) => (
          <Surface key={row.title} style={{ padding: 14, gap: 11 }}>
            <View style={{ flexDirection: 'row', gap: 11, alignItems: 'center' }}>
              <View style={[styles.icon, { backgroundColor: row.state === 'granted' || row.state === 'system_picker' ? colors.accentSoft : row.state === 'denied' ? colors.warningSoft : colors.blueSoft }]}>
                <PingoIcon name={row.icon} size={18} color={row.state === 'granted' || row.state === 'system_picker' ? colors.accent : row.state === 'denied' ? colors.warning : colors.blue} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <TextBlock size="small" style={{ fontWeight: '700' }}>{row.title}</TextBlock>
                <TextBlock size="eyebrow" color={row.state === 'denied' ? colors.warning : row.state === 'granted' || row.state === 'system_picker' ? colors.accent : colors.secondary}>{permissionLabel(row.state)}</TextBlock>
              </View>
              {row.showAction ? <Pressable accessibilityRole="button" disabled={busy} onPress={() => { void row.onPress?.(); }} style={({ pressed }) => [styles.action, { borderColor: colors.border, backgroundColor: colors.surfaceRaised }, busy && { opacity: 0.45 }, pressed && { opacity: 0.7 }]}>
                <TextBlock size="eyebrow" color={colors.blue}>{row.action}</TextBlock>
              </Pressable> : null}
            </View>
            <TextBlock size="small" color={colors.secondary}>{row.detail}</TextBlock>
          </Surface>
        ))}
      </View>}

      {Platform.OS !== 'web' ? <View style={{ marginTop: 14 }}><ActionButton title="Open device permission settings" onPress={() => { void Linking.openSettings(); }} variant="secondary" icon="settings" /></View> : null}
      <ErrorMessage message={actionError ?? (permissionQuery.isError ? 'Could not read this device’s permission settings.' : null)} />
    </Screen>
  );
}

const styles = {
  icon: { width: 38, height: 38, borderRadius: 13, alignItems: 'center' as const, justifyContent: 'center' as const },
  action: { minHeight: 38, borderWidth: 1, borderRadius: 12, paddingHorizontal: 10, justifyContent: 'center' as const, alignItems: 'center' as const },
};
