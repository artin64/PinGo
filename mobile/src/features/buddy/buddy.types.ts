import type * as THREE from 'three';

export const BUDDY_STATES = [
  'IDLE', 'HAPPY', 'VERY_HAPPY', 'LAUGHING', 'THINKING', 'LISTENING', 'FOCUSED', 'CURIOUS',
  'CONFUSED', 'SURPRISED', 'WORRIED', 'SAD', 'DISAPPOINTED', 'FRUSTRATED', 'ANGRY', 'SLEEPY',
  'SLEEPING', 'EXCITED', 'PROUD', 'LOVING', 'WORKING', 'CELEBRATING', 'APOLOGETIC', 'RELIEVED',
  'ERROR', 'SPEAKING', 'NEEDS_ATTENTION', 'OVERDUE', 'GREETING', 'THUMBS_UP', 'CAPTURE', 'SUCCESS',
  'ALERT', 'CALM',
] as const;

export type BuddyState = typeof BUDDY_STATES[number];
export type BuddyMouth = 'smile' | 'neutral' | 'open' | 'smallO' | 'frown';
export type BuddyMotion = 'idle' | 'bounce' | 'laugh' | 'think' | 'listen' | 'focus' | 'curious' | 'worry' | 'sad' | 'firm' | 'sleep' | 'excited' | 'proud' | 'loving' | 'speak' | 'relief' | 'error' | 'wave' | 'thumbsUp' | 'capture' | 'alert' | 'calm';

export interface BuddyExpression {
  eyeHeight: number;
  leftEyeHeight?: number;
  rightEyeHeight?: number;
  gazeX: number;
  gazeY: number;
  browLift: number;
  browTilt: number;
  headTilt: number;
  headLean: number;
  leftWing: number;
  rightWing: number;
  mouth: BuddyMouth;
  motion: BuddyMotion;
}

export interface BuddyRig {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  antenna: THREE.Group;
  leftEye: THREE.Group;
  rightEye: THREE.Group;
  leftPupil: THREE.Mesh;
  rightPupil: THREE.Mesh;
  leftBrow: THREE.Group;
  rightBrow: THREE.Group;
  leftWing: THREE.Group;
  rightWing: THREE.Group;
  leftThumb: THREE.Group;
  rightThumb: THREE.Group;
  starEyes: THREE.Mesh[];
  tearDrops: THREE.Mesh[];
  smile: THREE.Mesh;
  frown: THREE.Mesh;
  openMouth: THREE.Mesh;
  beak: THREE.Group;
  tongue: THREE.Mesh;
  groundShadow: THREE.Mesh;
}

export interface BuddySituation {
  listening?: boolean;
  processing?: boolean;
  error?: boolean;
  overdue?: boolean;
  needsAttention?: boolean;
  completed?: boolean;
  resting?: boolean;
}
