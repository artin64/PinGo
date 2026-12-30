import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, View } from 'react-native';

import type { BuddyState } from './buddy.types';

const STATES: Record<BuddyState, { column: number; row: number }> = {
  IDLE: { column: 0, row: 0 },
  HAPPY: { column: 1, row: 0 },
  VERY_HAPPY: { column: 0, row: 2 },
  LAUGHING: { column: 1, row: 0 },
  THINKING: { column: 2, row: 0 },
  LISTENING: { column: 2, row: 0 },
  FOCUSED: { column: 1, row: 3 },
  CURIOUS: { column: 2, row: 0 },
  CONFUSED: { column: 1, row: 1 },
  SURPRISED: { column: 4, row: 1 },
  WORRIED: { column: 2, row: 2 },
  SAD: { column: 4, row: 0 },
  DISAPPOINTED: { column: 3, row: 3 },
  FRUSTRATED: { column: 2, row: 1 },
  ANGRY: { column: 3, row: 0 },
  SLEEPY: { column: 3, row: 1 },
  SLEEPING: { column: 3, row: 1 },
  EXCITED: { column: 2, row: 3 },
  PROUD: { column: 0, row: 1 },
  LOVING: { column: 1, row: 2 },
  WORKING: { column: 0, row: 3 },
  CELEBRATING: { column: 0, row: 2 },
  APOLOGETIC: { column: 4, row: 0 },
  RELIEVED: { column: 4, row: 2 },
  ERROR: { column: 2, row: 2 },
  SPEAKING: { column: 4, row: 1 },
  NEEDS_ATTENTION: { column: 1, row: 1 },
  OVERDUE: { column: 3, row: 3 },
  GREETING: { column: 4, row: 3 },
  THUMBS_UP: { column: 0, row: 0 },
  CAPTURE: { column: 0, row: 3 },
  SUCCESS: { column: 0, row: 2 },
  ALERT: { column: 3, row: 2 },
  CALM: { column: 4, row: 2 },
};

/** Uses the supplied art-directed Buddy poses when a live 3D context is unavailable. */
export function BuddySprite({ state, size, animate = true, reducedMotion: reducedMotionOverride, visible = true }: {
  state: BuddyState; size: number; animate?: boolean; reducedMotion?: boolean; visible?: boolean;
}) {
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);
  const reducedMotion = reducedMotionOverride ?? systemReducedMotion;
  const [movement] = useState(() => new Animated.Value(0));
  const pose = STATES[state];
  const cellHeight = size * (5 / 6);

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => { if (mounted) setSystemReducedMotion(value); })
      .catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setSystemReducedMotion);
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    movement.stopAnimation();
    movement.setValue(0);
    if (!animate || !visible || reducedMotion) return undefined;

    const idleMotion = Animated.loop(Animated.sequence([
      Animated.timing(movement, { toValue: 1, duration: 1650, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(movement, { toValue: 0, duration: 1650, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    idleMotion.start();
    return () => idleMotion.stop();
  }, [animate, movement, reducedMotion, visible]);

  const translateY = movement.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.018] });
  const rotateY = movement.interpolate({ inputRange: [0, 1], outputRange: ['-3deg', '3deg'] });
  const rotateZ = movement.interpolate({ inputRange: [0, 1], outputRange: ['0.7deg', '-0.7deg'] });
  const scale = movement.interpolate({ inputRange: [0, 1], outputRange: [0.99, 1.02] });

  return (
    <View
      accessibilityLabel={`PINGO Buddy, ${state.toLowerCase().replaceAll('_', ' ')}`}
      accessibilityRole="image"
      style={{ width: size, height: size, borderRadius: size * 0.26, backgroundColor: 'transparent', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}
    >
      <Animated.View style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
        transform: [
          { perspective: size * 5 },
          { translateY },
          { rotateY },
          { rotateZ },
          { scale },
        ],
      }}>
        <View style={{ width: size, height: cellHeight, overflow: 'hidden' }}>
          <Image
            accessible={false}
            source={require('../../../assets/mascot/pingo-buddy-states-transparent.png')}
            resizeMode="stretch"
            style={{
              position: 'absolute',
              width: size * 5,
              height: cellHeight * 4,
              left: -pose.column * size,
              top: -pose.row * cellHeight,
            }}
          />
        </View>
      </Animated.View>
    </View>
  );
}
