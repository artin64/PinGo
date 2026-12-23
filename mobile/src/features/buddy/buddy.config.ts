import type { BuddyExpression, BuddyMouth, BuddyMotion, BuddySituation, BuddyState } from './buddy.types';

type PartialExpression = Partial<BuddyExpression> & { mouth?: BuddyMouth; motion?: BuddyMotion };

const neutral: BuddyExpression = {
  eyeHeight: 1,
  gazeX: 0,
  gazeY: 0,
  browLift: 0,
  browTilt: 0,
  headTilt: 0,
  headLean: 0,
  leftWing: 0.2,
  rightWing: -0.2,
  mouth: 'smile',
  motion: 'idle',
};

const expressions: Record<BuddyState, PartialExpression> = {
  IDLE: {},
  HAPPY: { browLift: 0.035, mouth: 'smile', motion: 'bounce' },
  VERY_HAPPY: { eyeHeight: 1.08, browLift: 0.1, leftWing: 1.12, rightWing: -1.12, mouth: 'open', motion: 'excited' },
  LAUGHING: { eyeHeight: 0.12, leftEyeHeight: 0.1, rightEyeHeight: 0.1, leftWing: 0.55, rightWing: -0.55, mouth: 'open', motion: 'laugh' },
  THINKING: { gazeX: 0.23, gazeY: 0.35, browLift: 0.08, browTilt: -0.1, headTilt: -0.13, rightWing: -0.9, mouth: 'smallO', motion: 'think' },
  LISTENING: { gazeY: 0.05, browLift: 0.06, headTilt: 0.12, mouth: 'neutral', motion: 'listen' },
  FOCUSED: { eyeHeight: 0.82, gazeY: -0.05, browLift: -0.09, headLean: 0.06, mouth: 'neutral', motion: 'focus' },
  CURIOUS: { gazeX: 0.12, gazeY: 0.2, browLift: 0.2, browTilt: -0.15, headTilt: -0.17, mouth: 'smallO', motion: 'curious' },
  CONFUSED: { gazeX: -0.12, browLift: 0.08, browTilt: 0.27, headTilt: 0.2, mouth: 'smallO', motion: 'think' },
  SURPRISED: { eyeHeight: 1.3, browLift: 0.25, headTilt: 0.03, mouth: 'smallO', motion: 'alert' },
  WORRIED: { eyeHeight: 0.93, browLift: 0.08, browTilt: 0.22, headTilt: 0.06, leftWing: 0.46, rightWing: -0.46, mouth: 'frown', motion: 'worry' },
  SAD: { eyeHeight: 0.77, browLift: -0.1, browTilt: 0.12, headTilt: 0.08, headLean: -0.11, leftWing: 0.43, rightWing: -0.43, mouth: 'frown', motion: 'sad' },
  DISAPPOINTED: { eyeHeight: 0.68, browLift: -0.08, headLean: -0.13, mouth: 'frown', motion: 'sad' },
  FRUSTRATED: { eyeHeight: 0.74, browLift: -0.24, browTilt: -0.05, headLean: 0.08, leftWing: 0.36, rightWing: -0.36, mouth: 'frown', motion: 'firm' },
  ANGRY: { eyeHeight: 0.64, browLift: -0.34, browTilt: -0.12, headLean: 0.12, leftWing: 0.42, rightWing: -0.42, mouth: 'frown', motion: 'firm' },
  SLEEPY: { eyeHeight: 0.42, browLift: -0.06, headTilt: 0.07, headLean: -0.08, mouth: 'neutral', motion: 'sleep' },
  SLEEPING: { eyeHeight: 0.04, leftEyeHeight: 0.04, rightEyeHeight: 0.04, headTilt: 0.2, headLean: -0.2, leftWing: 0.42, rightWing: -0.42, mouth: 'smile', motion: 'sleep' },
  EXCITED: { eyeHeight: 1.16, browLift: 0.18, leftWing: 1.65, rightWing: -1.65, mouth: 'open', motion: 'excited' },
  PROUD: { eyeHeight: 0.96, browLift: 0.08, headLean: 0.1, mouth: 'smile', motion: 'proud' },
  LOVING: { eyeHeight: 0.82, browLift: 0.12, headTilt: -0.15, leftWing: 0.62, rightWing: -0.62, mouth: 'smile', motion: 'loving' },
  WORKING: { eyeHeight: 0.82, gazeY: -0.03, browLift: -0.12, headLean: 0.05, rightWing: -0.6, mouth: 'neutral', motion: 'focus' },
  CELEBRATING: { eyeHeight: 1.08, browLift: 0.16, leftWing: 1.95, rightWing: -1.95, mouth: 'open', motion: 'excited' },
  APOLOGETIC: { eyeHeight: 0.8, browLift: 0.02, browTilt: 0.15, headLean: -0.16, mouth: 'frown', motion: 'sad' },
  RELIEVED: { eyeHeight: 0.82, browLift: 0.03, headLean: -0.03, mouth: 'smile', motion: 'relief' },
  ERROR: { eyeHeight: 0.9, gazeX: -0.12, browLift: 0.12, browTilt: 0.2, headTilt: 0.12, mouth: 'smallO', motion: 'error' },
  SPEAKING: { eyeHeight: 0.98, mouth: 'open', motion: 'speak' },
  NEEDS_ATTENTION: { eyeHeight: 0.87, browLift: 0.13, browTilt: 0.2, leftWing: 0.42, rightWing: -0.42, mouth: 'frown', motion: 'worry' },
  OVERDUE: { eyeHeight: 0.72, browLift: -0.12, headLean: 0.04, leftWing: 0.36, rightWing: -0.36, mouth: 'neutral', motion: 'firm' },
  GREETING: { leftEyeHeight: 1, rightEyeHeight: 0.06, browLift: 0.09, leftWing: 2.12, mouth: 'open', motion: 'wave' },
  THUMBS_UP: { leftEyeHeight: 1, rightEyeHeight: 0.06, browLift: 0.08, leftWing: 2.12, mouth: 'smile', motion: 'thumbsUp' },
  CAPTURE: { eyeHeight: 1.04, gazeY: -0.05, leftWing: 0.58, mouth: 'smile', motion: 'capture' },
  SUCCESS: { leftEyeHeight: 1, rightEyeHeight: 0.06, browLift: 0.08, leftWing: 2.12, mouth: 'smile', motion: 'thumbsUp' },
  ALERT: { eyeHeight: 1.2, browLift: 0.18, headTilt: -0.04, mouth: 'smallO', motion: 'alert' },
  CALM: { eyeHeight: 0.94, browLift: 0.01, headTilt: 0.025, mouth: 'smile', motion: 'calm' },
};

export const BUDDY_EXPRESSIONS: Record<BuddyState, BuddyExpression> = Object.fromEntries(
  Object.entries(expressions).map(([state, values]) => [state, { ...neutral, ...values }]),
) as Record<BuddyState, BuddyExpression>;

export function resolveBuddyState(situation: BuddySituation): BuddyState {
  if (situation.listening) return 'LISTENING';
  if (situation.error) return 'ERROR';
  if (situation.processing) return 'THINKING';
  if (situation.completed) return 'SUCCESS';
  if (situation.overdue) return 'OVERDUE';
  if (situation.needsAttention) return 'NEEDS_ATTENTION';
  if (situation.resting) return 'SLEEPING';
  return 'IDLE';
}

export function buddyStateFromMood(mood: string): BuddyState {
  const mapping: Record<string, BuddyState> = {
    idle: 'IDLE', greeting: 'GREETING', listening: 'LISTENING', thinking: 'THINKING', processing: 'WORKING',
    needsAttention: 'NEEDS_ATTENTION', overdue: 'OVERDUE', success: 'SUCCESS', error: 'ERROR', resting: 'SLEEPING',
  };
  return mapping[mood] || 'IDLE';
}
