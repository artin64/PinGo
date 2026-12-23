import { GLView, type ExpoWebGLRenderingContext } from 'expo-gl';
import * as THREE from 'three';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, AppState, Platform, Text, View } from 'react-native';

import { usePingoTheme } from '@/lib/theme';

import { BuddyAnimationController } from './BuddyAnimationController';
import { createBuddyRig, disposeBuddyRig } from './BuddyModel';
import type { BuddyRig, BuddyState } from './buddy.types';

const STATE_LABELS: Record<BuddyState, string> = {
  IDLE: 'ready to help', HAPPY: 'happy', VERY_HAPPY: 'very happy', LAUGHING: 'laughing',
  THINKING: 'thinking', LISTENING: 'listening', FOCUSED: 'focused', CURIOUS: 'curious',
  CONFUSED: 'confused', SURPRISED: 'surprised', WORRIED: 'concerned', SAD: 'sad',
  DISAPPOINTED: 'disappointed', FRUSTRATED: 'frustrated', ANGRY: 'firm', SLEEPY: 'sleepy',
  SLEEPING: 'resting', EXCITED: 'excited', PROUD: 'proud', LOVING: 'warm and happy',
  WORKING: 'working', CELEBRATING: 'celebrating', APOLOGETIC: 'sorry', RELIEVED: 'relieved',
  ERROR: 'needs help with a problem', SPEAKING: 'speaking', NEEDS_ATTENTION: 'noticing something that needs attention',
  OVERDUE: 'a reminder is overdue',
  GREETING: 'waving hello', THUMBS_UP: 'giving a thumbs up', CAPTURE: 'noticing your capture',
  SUCCESS: 'celebrating a success', ALERT: 'alert and attentive', CALM: 'calm and ready',
};

function colorForState(state: BuddyState, colors: ReturnType<typeof usePingoTheme>) {
  if (state === 'THINKING' || state === 'FOCUSED' || state === 'WORKING') return colors.blue;
  if (state === 'WORRIED' || state === 'NEEDS_ATTENTION' || state === 'SURPRISED' || state === 'CURIOUS' || state === 'ALERT') return colors.warning;
  if (state === 'OVERDUE' || state === 'FRUSTRATED' || state === 'ANGRY' || state === 'ERROR' || state === 'CONFUSED') return colors.danger;
  return colors.accentSolid;
}

function createRenderer(gl: ExpoWebGLRenderingContext) {
  const canvasShim = {
    width: gl.drawingBufferWidth,
    height: gl.drawingBufferHeight,
    clientWidth: gl.drawingBufferWidth,
    clientHeight: gl.drawingBufferHeight,
    style: {},
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    setAttribute: () => undefined,
    removeAttribute: () => undefined,
  } as unknown as HTMLCanvasElement;

  const renderer = new THREE.WebGLRenderer({
    canvas: canvasShim,
    context: gl as unknown as WebGLRenderingContext,
    antialias: true,
    alpha: true,
    powerPreference: 'low-power',
  });
  // expo-gl's drawing buffer is already at the device pixel resolution.
  renderer.setPixelRatio(1);
  renderer.setSize(gl.drawingBufferWidth, gl.drawingBufferHeight, false);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = false;
  return renderer;
}

function createScene() {
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#EAFBFF', '#20365B', 2.15));
  const key = new THREE.DirectionalLight('#FFFFFF', 2.4);
  key.position.set(-3, 4, 5);
  scene.add(key);
  const fill = new THREE.DirectionalLight('#65DFF4', 1.2);
  fill.position.set(3, 1, 3);
  scene.add(fill);
  const rim = new THREE.DirectionalLight('#60C8FF', 1.7);
  rim.position.set(0, 2, -3);
  scene.add(rim);
  return scene;
}

export function BuddyRenderer({
  state,
  size,
  animate,
  reducedMotion,
  visible,
}: {
  state: BuddyState;
  size: number;
  animate: boolean;
  reducedMotion?: boolean;
  visible: boolean;
}) {
  const colors = usePingoTheme();
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);
  const [contextFailed, setContextFailed] = useState(false);
  const [contextReady, setContextReady] = useState(false);
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');
  const currentState = useRef(state);
  const renderer = useRef<THREE.WebGLRenderer | null>(null);
  const glContext = useRef<ExpoWebGLRenderingContext | null>(null);
  const scene = useRef<THREE.Scene | null>(null);
  const camera = useRef<THREE.PerspectiveCamera | null>(null);
  const rig = useRef<BuddyRig | null>(null);
  const controller = useRef(new BuddyAnimationController());

  const motionReduced = reducedMotion ?? systemReducedMotion;
  // Small conversation avatars use the lightweight fallback instead of opening a GL
  // context per message. Hidden screens retain their scene but stop its render loop.
  const canRender = Platform.OS !== 'web' && !contextFailed && size >= 48;

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => { if (mounted) setSystemReducedMotion(value); })
      .catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setSystemReducedMotion);
    const appSubscription = AppState.addEventListener('change', (next) => setAppActive(next === 'active'));
    return () => {
      mounted = false;
      subscription.remove();
      appSubscription.remove();
    };
  }, []);

  useEffect(() => { currentState.current = state; }, [state]);

  const onContextCreate = useCallback((gl: ExpoWebGLRenderingContext) => {
    let threeRenderer: THREE.WebGLRenderer | null = null;
    let buddyScene: THREE.Scene | null = null;
    let buddyRig: BuddyRig | null = null;
    try {
      threeRenderer = createRenderer(gl);
      buddyScene = createScene();
      const buddyCamera = new THREE.PerspectiveCamera(34, gl.drawingBufferWidth / gl.drawingBufferHeight, 0.1, 50);
      buddyCamera.position.set(0, 0.02, 5.2);
      buddyCamera.lookAt(0, 0, 0);
      buddyRig = createBuddyRig(buddyScene);
      threeRenderer.render(buddyScene, buddyCamera);
      gl.endFrameEXP();
      renderer.current = threeRenderer;
      glContext.current = gl;
      scene.current = buddyScene;
      camera.current = buddyCamera;
      rig.current = buddyRig;
      setContextReady(true);
    } catch {
      if (buddyScene && buddyRig) disposeBuddyRig(buddyScene, buddyRig);
      threeRenderer?.dispose();
      setContextFailed(true);
    }
  }, []);

  useEffect(() => {
    if (!canRender || !contextReady || !renderer.current || !glContext.current || !scene.current || !camera.current || !rig.current || !visible || !appActive) return undefined;
    const renderOnce = (time: number) => {
      if (!renderer.current || !glContext.current || !scene.current || !camera.current || !rig.current) return;
      controller.current.update(rig.current, currentState.current, time, 1, true);
      renderer.current.render(scene.current, camera.current);
      glContext.current.endFrameEXP();
    };
    if (motionReduced || !animate) {
      renderOnce(performance.now() / 1000);
      return undefined;
    }
    let frameId = 0;
    let lastFrameAt = 0;
    const run = (now: number) => {
      frameId = requestAnimationFrame(run);
      if (!renderer.current || !glContext.current || !scene.current || !camera.current || !rig.current) return;
      if (typeof glContext.current.isContextLost === 'function' && glContext.current.isContextLost()) {
        setContextFailed(true);
        return;
      }
      const interval = 1000 / 30;
      if (now - lastFrameAt < interval) return;
      const delta = lastFrameAt ? Math.min((now - lastFrameAt) / 1000, 1 / 20) : 1 / 30;
      lastFrameAt = now;
      controller.current.update(rig.current, currentState.current, now / 1000, delta, false);
      renderer.current.render(scene.current, camera.current);
      glContext.current.endFrameEXP();
    };
    frameId = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frameId);
  }, [animate, appActive, canRender, contextReady, motionReduced, state, visible]);

  useEffect(() => () => {
    if (scene.current && rig.current) disposeBuddyRig(scene.current, rig.current);
    renderer.current?.dispose();
    renderer.current = null;
    glContext.current = null;
    scene.current = null;
    camera.current = null;
    rig.current = null;
  }, []);

  const accent = colorForState(state, colors);
  const accessibilityLabel = `PINGO Buddy, ${STATE_LABELS[state]}`;

  return (
    <View accessibilityLabel={accessibilityLabel} accessibilityRole="image" style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View pointerEvents="none" style={{ position: 'absolute', width: size * 0.95, height: size * 0.95, borderRadius: size, borderWidth: 1, borderColor: `${accent}35` }} />
      <View pointerEvents="none" style={{ position: 'absolute', width: size * 0.78, height: size * 0.78, borderRadius: size, borderWidth: 1, borderColor: `${accent}66` }} />
      {canRender ? <GLView key="pingo-buddy-gl" pointerEvents="none" style={{ width: size, height: size, backgroundColor: 'transparent' }} msaaSamples={2} onContextCreate={onContextCreate} /> : <BuddyFallback size={size} state={state} accent={accent} />}
    </View>
  );
}

function BuddyFallback({ size, state, accent }: { size: number; state: BuddyState; accent: string }) {
  const closedEyes = state === 'SLEEPING' || state === 'SLEEPY' || state === 'LAUGHING' || state === 'CELEBRATING';
  const wink = state === 'GREETING' || state === 'THUMBS_UP' || state === 'SUCCESS';
  const worried = state === 'WORRIED' || state === 'SAD' || state === 'DISAPPOINTED' || state === 'NEEDS_ATTENTION' || state === 'OVERDUE' || state === 'ERROR';
  const surprised = state === 'SURPRISED' || state === 'CONFUSED' || state === 'CURIOUS' || state === 'ALERT';
  const happyPose = state === 'VERY_HAPPY' || state === 'EXCITED' || state === 'CELEBRATING';
  return (
    <View style={{ width: size * 0.76, height: size * 0.82, marginTop: size * 0.08, borderRadius: size * 0.37, backgroundColor: '#18335F', alignItems: 'center', justifyContent: 'center', shadowColor: accent, shadowOpacity: 0.25, shadowRadius: size * 0.15, shadowOffset: { width: 0, height: size * 0.06 }, elevation: 4 }}>
      <View style={{ position: 'absolute', bottom: size * 0.015, left: size * 0.08, width: size * 0.24, height: size * 0.1, borderRadius: size * 0.08, backgroundColor: '#FFB324', transform: [{ rotate: '-8deg' }] }} />
      <View style={{ position: 'absolute', bottom: size * 0.015, right: size * 0.08, width: size * 0.24, height: size * 0.1, borderRadius: size * 0.08, backgroundColor: '#FFB324', transform: [{ rotate: '8deg' }] }} />
      <View style={{ position: 'absolute', top: -size * 0.13, left: size * 0.55, width: size * 0.035, height: size * 0.18, borderRadius: size, backgroundColor: '#102544', transform: [{ rotate: '22deg' }] }} />
      <View style={{ position: 'absolute', top: -size * 0.21, left: size * 0.65, width: size * 0.13, height: size * 0.13, borderRadius: size, backgroundColor: '#35C9E6', borderWidth: 1.5, borderColor: '#B8F6FF' }} />
      <View style={{ position: 'absolute', left: -size * 0.11, top: size * 0.29, width: size * 0.19, height: size * 0.25, borderRadius: size, backgroundColor: '#147BBD', borderWidth: 4, borderColor: '#35C9E6' }}>
        <View style={{ position: 'absolute', left: '23%', top: '18%', width: '54%', height: '64%', borderRadius: size, borderWidth: 1.5, borderColor: '#A6F8FF' }} />
      </View>
      <View style={{ position: 'absolute', right: -size * 0.11, top: size * 0.29, width: size * 0.19, height: size * 0.25, borderRadius: size, backgroundColor: '#147BBD', borderWidth: 4, borderColor: '#35C9E6' }}>
        <View style={{ position: 'absolute', left: '23%', top: '18%', width: '54%', height: '64%', borderRadius: size, borderWidth: 1.5, borderColor: '#A6F8FF' }} />
      </View>
      <View style={{ position: 'absolute', left: -size * 0.12, bottom: size * 0.17, width: size * 0.2, height: size * (happyPose ? 0.34 : 0.3), borderRadius: size, backgroundColor: '#18335F', transform: [{ rotate: happyPose ? '-72deg' : state === 'GREETING' || state === 'THUMBS_UP' || state === 'SUCCESS' ? '-108deg' : '-23deg' }] }} />
      <View style={{ position: 'absolute', right: -size * 0.12, bottom: size * 0.17, width: size * 0.2, height: size * 0.3, borderRadius: size, backgroundColor: '#18335F', transform: [{ rotate: happyPose ? '72deg' : '23deg' }] }} />
      <View style={{ width: size * 0.58, height: size * 0.49, borderRadius: size * 0.29, backgroundColor: '#F8FBFF', alignItems: 'center', justifyContent: 'center', marginTop: -size * 0.045 }}>
        <View style={{ flexDirection: 'row', gap: size * 0.075, marginTop: size * 0.015 }}>
          {[-1, 1].map((side) => (
            <View key={side} style={{ width: size * 0.13, height: closedEyes || (wink && side === 1) ? size * 0.035 : size * 0.16, borderRadius: size, backgroundColor: closedEyes || (wink && side === 1) ? 'transparent' : '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderBottomWidth: closedEyes || (wink && side === 1) ? 2 : 0, borderColor: '#102544' }}>
              {!closedEyes && !(wink && side === 1) ? <View style={{ width: size * 0.064, height: size * 0.092, borderRadius: size, backgroundColor: '#102544', transform: [{ translateX: side * size * 0.006 }] }} /> : null}
            </View>
          ))}
        </View>
        <View style={{ width: size * 0.13, height: size * 0.08, marginTop: size * 0.025, borderRadius: size * 0.04, backgroundColor: '#FFC247', transform: [{ rotate: '45deg' }] }} />
        {surprised ? <View style={{ position: 'absolute', bottom: size * 0.015, width: size * 0.055, height: size * 0.07, borderRadius: size, backgroundColor: '#102544' }} />
          : <View style={{ position: 'absolute', bottom: size * 0.025, width: size * 0.15, height: size * 0.055, borderBottomWidth: 2, borderColor: worried ? '#52668B' : '#102544', borderBottomLeftRadius: size, borderBottomRightRadius: size, transform: [{ scaleY: worried ? -1 : 1 }] }} />}
        {state === 'SAD' || state === 'DISAPPOINTED' ? <View style={{ position: 'absolute', left: size * 0.105, top: size * 0.25, width: size * 0.026, height: size * 0.052, borderRadius: size, backgroundColor: '#57D9F2' }} /> : null}
      </View>
      <View style={{ position: 'absolute', bottom: size * 0.03, width: size * 0.24, height: size * 0.135, borderRadius: size, backgroundColor: '#0C1B37', borderWidth: 2, borderColor: '#35C9E6', alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: '#F8FBFF', fontWeight: '900', fontSize: size * 0.105, lineHeight: size * 0.12 }}>P</Text>
      </View>
    </View>
  );
}
