import * as THREE from 'three';

import { BUDDY_EXPRESSIONS } from './buddy.config';
import type { BuddyRig, BuddyState } from './buddy.types';

const lerp = (current: number, target: number, delta: number, speed = 11) => THREE.MathUtils.damp(current, target, speed, delta);

export class BuddyAnimationController {
  private previousState: BuddyState = 'IDLE';
  private stateStartedAt = 0;
  private mouthAmount = 0;

  update(rig: BuddyRig, requestedState: BuddyState, time: number, delta: number, reducedMotion: boolean) {
    if (requestedState !== this.previousState) {
      this.previousState = requestedState;
      this.stateStartedAt = time;
    }

    const stateAge = Math.max(0, time - this.stateStartedAt);
    const transientDuration = requestedState === 'GREETING' ? 1.8
      : requestedState === 'THUMBS_UP' || requestedState === 'SUCCESS' ? 2.2
        : requestedState === 'CAPTURE' ? 1.1
          : Number.POSITIVE_INFINITY;
    const state = stateAge > transientDuration ? 'IDLE' : requestedState;
    const expression = BUDDY_EXPRESSIONS[state];
    const t = stateAge;
    const breath = reducedMotion ? 0 : Math.sin(time * 1.35) * 0.018;
    const bob = reducedMotion ? 0 : this.motionOffset(expression.motion, t, time);
    const leftBlink = reducedMotion || (expression.leftEyeHeight ?? expression.eyeHeight) < 0.12 ? 1 : this.blinkScale(time);
    const rightBlink = reducedMotion || (expression.rightEyeHeight ?? expression.eyeHeight) < 0.12 ? 1 : this.blinkScale(time + 1.35);

    rig.root.position.y = lerp(rig.root.position.y, bob + breath, delta);
    rig.root.rotation.z = lerp(rig.root.rotation.z, reducedMotion ? 0 : this.motionRoll(expression.motion, t), delta, 8);
    rig.body.scale.y = lerp(rig.body.scale.y, 1 + breath * 0.8, delta, 7);

    const talking = expression.motion === 'speak';
    const talkWiggle = !reducedMotion && talking ? Math.abs(Math.sin(time * 10)) * 0.045 : 0;
    rig.head.rotation.z = lerp(rig.head.rotation.z, expression.headTilt + (reducedMotion ? 0 : Math.sin(time * 0.62) * 0.014), delta);
    rig.head.rotation.x = lerp(rig.head.rotation.x, expression.headLean + talkWiggle, delta);
    rig.head.rotation.y = lerp(rig.head.rotation.y, reducedMotion ? 0 : Math.sin(time * 0.56) * 0.025, delta);
    rig.antenna.rotation.z = lerp(rig.antenna.rotation.z, -0.28 + (reducedMotion ? 0 : Math.sin(time * 1.8 + t) * 0.055), delta, 6);
    rig.antenna.rotation.x = lerp(rig.antenna.rotation.x, expression.motion === 'listen' ? 0.1 : 0, delta, 7);

    const leftEyeHeight = (expression.leftEyeHeight ?? expression.eyeHeight) * leftBlink;
    const rightEyeHeight = (expression.rightEyeHeight ?? expression.eyeHeight) * rightBlink;
    rig.leftEye.scale.y = lerp(rig.leftEye.scale.y, leftEyeHeight, delta, 20);
    rig.rightEye.scale.y = lerp(rig.rightEye.scale.y, rightEyeHeight, delta, 20);
    this.movePupil(rig.leftPupil, expression.gazeX, expression.gazeY, delta);
    this.movePupil(rig.rightPupil, expression.gazeX, expression.gazeY, delta);
    rig.leftBrow.rotation.z = lerp(rig.leftBrow.rotation.z, expression.browTilt, delta);
    rig.rightBrow.rotation.z = lerp(rig.rightBrow.rotation.z, -expression.browTilt, delta);
    rig.leftBrow.position.y = lerp(rig.leftBrow.position.y, 0.355 + expression.browLift, delta);
    rig.rightBrow.position.y = lerp(rig.rightBrow.position.y, 0.355 + expression.browLift * 0.8, delta);

    const wingWave = reducedMotion ? 0 : this.wingMovement(expression.motion, time, t);
    rig.leftWing.rotation.z = lerp(rig.leftWing.rotation.z, expression.leftWing + wingWave, delta, 8);
    rig.rightWing.rotation.z = lerp(rig.rightWing.rotation.z, expression.rightWing - wingWave, delta, 8);
    const thumbPulse = reducedMotion || expression.motion !== 'thumbsUp' ? 0 : Math.sin(t * 2.5) * 0.035;
    rig.leftThumb.rotation.z = lerp(rig.leftThumb.rotation.z, -0.42 - thumbPulse, delta, 9);
    rig.rightThumb.rotation.z = lerp(rig.rightThumb.rotation.z, 0.42 + thumbPulse, delta, 9);
    rig.beak.scale.y = lerp(rig.beak.scale.y, talking ? 0.88 + talkWiggle * 2 : expression.mouth === 'open' ? 0.94 : 1, delta, 22);

    const targetMouth = expression.mouth === 'open' ? 1 : expression.mouth === 'smallO' ? 0.68 : 0;
    this.mouthAmount = lerp(this.mouthAmount, targetMouth + talkWiggle * (talking ? 5 : 0), delta, 22);
    const baseMouthScale = rig.openMouth.userData.baseScale as THREE.Vector3 | undefined;
    if (baseMouthScale) rig.openMouth.scale.set(baseMouthScale.x, baseMouthScale.y * Math.max(0.015, this.mouthAmount), baseMouthScale.z);
    rig.openMouth.visible = this.mouthAmount > 0.035;
    rig.tongue.visible = this.mouthAmount > 0.62;
    const baseTongueScale = rig.tongue.userData.baseScale as THREE.Vector3 | undefined;
    if (baseTongueScale) rig.tongue.scale.set(baseTongueScale.x, baseTongueScale.y * Math.max(0.02, this.mouthAmount), baseTongueScale.z);
    rig.smile.visible = expression.mouth === 'smile' || (talking && this.mouthAmount < 0.15);
    rig.frown.visible = expression.mouth === 'frown';
    const starEyes = expression.motion === 'excited' || state === 'CELEBRATING';
    rig.starEyes.forEach((star) => { star.visible = starEyes; });
    const tears = state === 'SAD' || state === 'DISAPPOINTED';
    rig.tearDrops.forEach((tear) => { tear.visible = tears; });
    const shadowBase = rig.groundShadow.userData.baseScale as THREE.Vector3 | undefined;
    if (shadowBase) {
      rig.groundShadow.scale.x = shadowBase.x * (1 + Math.abs(bob) * 1.4);
      rig.groundShadow.scale.y = shadowBase.y * (1 + Math.abs(bob) * 0.6);
    }
  }

  private movePupil(pupil: THREE.Mesh, gazeX: number, gazeY: number, delta: number) {
    const base = pupil.userData.basePosition as THREE.Vector3 | undefined;
    if (!base) return;
    pupil.position.x = lerp(pupil.position.x, base.x + gazeX * 0.045, delta);
    pupil.position.y = lerp(pupil.position.y, base.y + gazeY * 0.035, delta);
  }

  private motionOffset(motion: string, t: number, time: number) {
    if (motion === 'bounce') return Math.max(0, Math.sin(time * 3.4)) * 0.035;
    if (motion === 'excited') return t < 1.45 ? Math.abs(Math.sin(t * 7.1)) * 0.115 : Math.sin(time * 1.2) * 0.012;
    if (motion === 'laugh') return Math.sin(t * 13) * 0.022;
    if (motion === 'sleep') return Math.sin(time * 0.72) * 0.012;
    if (motion === 'speak') return Math.sin(time * 6) * 0.012;
    if (motion === 'relief') return Math.sin(time * 0.7) * 0.01;
    if (motion === 'wave') return Math.sin(t * 5.5) * 0.012;
    if (motion === 'thumbsUp') return t < 0.75 ? Math.sin(t * 5) * 0.022 : Math.sin(time * 1.1) * 0.006;
    if (motion === 'capture') return t < 0.55 ? Math.sin(t * 5) * 0.018 : Math.sin(time * 1.2) * 0.006;
    if (motion === 'alert') return t < 0.35 ? (1 - t / 0.35) * 0.045 : Math.sin(time * 1.1) * 0.004;
    if (motion === 'calm') return Math.sin(time * 0.72) * 0.009;
    return Math.sin(time * 1.6) * 0.006;
  }

  private motionRoll(motion: string, t: number) {
    if (motion === 'laugh') return Math.sin(t * 13) * 0.018;
    if (motion === 'think' || motion === 'curious') return Math.sin(t * 1.4) * 0.008;
    if (motion === 'worry') return Math.sin(t * 2.1) * 0.009;
    if (motion === 'error') return Math.sin(t * 3.2) * 0.012;
    return 0;
  }

  private wingMovement(motion: string, time: number, t: number) {
    if (motion === 'excited') return t < 1.45 ? Math.sin(t * 7) * 0.12 : 0;
    if (motion === 'wave') return Math.sin(t * 8) * Math.min(0.15, Math.max(0, t * 0.15));
    if (motion === 'thumbsUp') return Math.sin(t * 2.4) * 0.018;
    if (motion === 'capture') return t < 0.45 ? Math.sin(t * 7) * 0.07 : 0;
    if (motion === 'speak') return Math.sin(time * 4) * 0.025;
    if (motion === 'listen') return Math.sin(time * 1.9) * 0.018;
    return 0;
  }

  private blinkScale(time: number) {
    const phase = time % 4.25;
    if (phase < 4.02) return 1;
    if (phase < 4.1) return THREE.MathUtils.lerp(1, 0.08, (phase - 4.02) / 0.08);
    if (phase < 4.18) return THREE.MathUtils.lerp(0.08, 1, (phase - 4.1) / 0.08);
    return 1;
  }
}
