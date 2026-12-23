# PINGO Buddy 3D — Implementation Notes

## Reference and design

`mobile/assets/mascot/reference/pingo-buddy-hero.png` and `pingo-buddy-states.png` are the supplied hero and state references. The native character keeps PINGO's navy shell and white penguin face and now emphasizes the reference's cyan double ear rings, cyan antenna, round yellow beak, orange feet, white P chest mark, glossy eye highlights and separate raised hand/thumb geometry. The neutral state keeps both eyes open. The Today greeting, wink and thumbs-up are short interaction states.

## Runtime and controls

Buddy is rendered by the existing Three.js scene in `mobile/src/features/buddy/BuddyRenderer.tsx` through Expo GL. The editable runtime geometry is in `BuddyModel.ts`; the expressive state table is in `buddy.config.ts`; `BuddyAnimationController.ts` applies damped state transitions, blinking, gaze, breathing, beak motion and gestures. The model uses named, independently animated groups for the body, head, antenna, wings, hands, eyes and brows. Shared sphere geometry is allocated per rig and disposed with its scene.

Implemented expression families include:

- **Idle / calm:** open eyes, relaxed arms, breathing and independent blinks.
- **Greeting / thumbs-up / success:** one-eye wink, raised left hand and a short return to idle.
- **Listening / thinking / focused:** gaze, brow, head and arm changes.
- **Happy / excited / celebration:** open beak, lifted arms and star shaped eye overlays.
- **Alert / needs attention / overdue / error:** restrained focused or concerned expression.
- **Sleep / sad:** closed eyes or a gentle concerned face.
- **Capture:** brief acknowledgment while saving is in progress.

The states are connected to Today, Ask PINGO and the capture screen. Buddy does not show a success state when a save or request fails.

## Rendering safeguards

The current renderer caps the animated loop at 30 FPS, stops it when the app is backgrounded or the component is hidden, respects Android/iOS Reduce Motion, uses a lightweight React Native fallback on web and for small avatars, and falls back if GL initialization or context health fails. No new native dependencies were added.

## Source asset limits

The input repository contained a procedural Three.js Buddy and a 2D state reference, but no Blender project, production GLB, turnaround views or source animation clips. This change extends the in-app 3D rig and procedural animation controller. It does not claim to provide a Blender-authored mesh, skeletal skinning, exportable GLB clips or pixel-identical geometry. Device review is still needed to judge final proportions and shading on the target Android and iOS GPUs.

## Validation

- `npm ci`: completed from the mobile lockfile.
- `tsc --noEmit`: passed.
- `expo lint`: passed.
- `expo config --type public`: passed.
- `expo export --platform android`: passed; 1,782 modules bundled after lockfile updates.
- `expo export --platform ios`: passed; 1,718 modules bundled after lockfile updates.
- `npm audit fix`: applied non-breaking lockfile updates. The remaining audit report contains three moderate `minimatch` advisories in Expo SDK 58 build/fingerprint dependencies. `npm audit fix --force` proposes downgrading Expo to SDK 52, so that breaking downgrade was not applied. Expo's SDK 58 issue says these findings affect build tooling rather than shipped app code; review the upstream patch before release: [Expo issue #52735](https://github.com/expo/expo/issues/52735).
- `expo install --check`: blocked because Expo CLI attempted to create its response cache under the restricted user profile (`C:\Users\krasn\.expo`). This workspace did not grant that path. TypeScript, lint, config resolution and Android/iOS bundle exports passed.
- No physical-device render, frame-rate or memory measurements were performed. These exports validate JavaScript bundling only, not native compilation, signing, store review or hardware behavior.
