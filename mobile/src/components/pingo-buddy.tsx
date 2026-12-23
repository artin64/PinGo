import { Platform } from 'react-native';

import { BuddyRenderer } from '@/features/buddy/BuddyRenderer';
import { BuddySprite } from '@/features/buddy/BuddySprite';
import { buddyStateFromMood } from '@/features/buddy/buddy.config';
import type { BuddyState } from '@/features/buddy/buddy.types';

export type PingoBuddyMood =
  | 'idle'
  | 'greeting'
  | 'listening'
  | 'thinking'
  | 'processing'
  | 'needsAttention'
  | 'overdue'
  | 'success'
  | 'error'
  | 'resting';

/** Shared PINGO character facade for the high fidelity artwork and native 3D rig. */
export function PingoBuddy({
  mood = 'idle',
  state,
  size = 64,
  animate = true,
  reducedMotion,
  visible = true,
}: {
  mood?: PingoBuddyMood;
  state?: BuddyState;
  size?: number;
  animate?: boolean;
  reducedMotion?: boolean;
  visible?: boolean;
}) {
  const resolvedState = state ?? buddyStateFromMood(mood);
  if (Platform.OS === 'web' || size >= 128) {
    return <BuddySprite state={resolvedState} size={size} animate={animate} reducedMotion={reducedMotion} visible={visible} />;
  }

  return (
    <BuddyRenderer
      state={resolvedState}
      size={size}
      animate={animate}
      reducedMotion={reducedMotion}
      visible={visible}
    />
  );
}
