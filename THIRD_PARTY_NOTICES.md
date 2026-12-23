# Third-party notices

## Changes in this delivery

No source code, widget script or dependencies from the supplied ChatWidget AI archive or from the optional GitHub repositories named in the design prompt were copied into PINGO. The Buddy changes extend the existing PINGO Three.js implementation and use the existing Expo GL and Three.js dependencies already declared in `mobile/package.json`.

The supplied Buddy hero and state references are retained at `mobile/assets/mascot/reference/pingo-buddy-hero.png` and `mobile/assets/mascot/reference/pingo-buddy-states.png` as user-provided project assets.

## Existing runtime dependencies

The mobile project declares Expo SDK 58 (`expo-gl` `~58.0.4`), Three.js (`^0.187.0`), React Native and the other dependencies in `mobile/package.json` and `mobile/package-lock.json`. Their respective upstream licenses and notices continue to apply. This file records the scope of new integration work; it is not a complete generated inventory of every transitive npm package. Generate and review a full dependency-license inventory before public distribution.

## ChatWidget AI archive

The supplied ChatWidget AI v7.28.1 archive was evaluated but not integrated. It contained no top-level license file, and none of its source is redistributed in this project.

## GitHub candidates reviewed for the supplied prompts

These repositories were considered while checking the requested integrations. No files, generated assets, or package dependencies were copied from them in this delivery, so there are no integrated commit SHAs or modified third-party files to list.

| Repository | License shown by source page | Decision |
| --- | --- | --- |
| [panel-ui/PanelUI](https://github.com/panel-ui/PanelUI) | MIT | Not integrated. It introduces Uniwind/Tailwind setup beside PINGO's current token/component system; no component-level visual proof was completed. |
| [muratcakmak/expo-ai-elements](https://github.com/muratcakmak/expo-ai-elements) | MIT | Not integrated. Its README lists a different Expo/React Native stack and Vercel AI SDK conventions; PINGO uses Expo 58 and its own FastAPI contract. |
| [waqarilyas/Cents-and-Sense](https://github.com/waqarilyas/Cents-and-Sense) | MIT | No code copied. The repository page and license were checked; its source, transitive dependencies, and exact commit were not audited for reuse. |
| [LottieFiles/dotlottie-react-native](https://github.com/LottieFiles/dotlottie-react-native) | MIT | Not integrated. The native player requires native binaries/development builds and no specific animation asset was selected. |
| [rive-app/rive-nitro-react-native](https://github.com/rive-app/rive-nitro-react-native) | MIT | Not integrated. No `.riv` asset or Expo native proof of concept was available. |

These decisions are an integration screening, not a full legal review or dependency audit. Verify the exact commit and every transitive license before adding any of these packages to a public commercial release.
