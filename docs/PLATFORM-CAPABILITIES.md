# Mobile platform capabilities

This matrix describes the implementation in this repository. “Available” means the app uses a documented Expo/OS API; notification delivery still depends on user settings and platform credentials.

| Capability | Android | iOS | Permission or API | Status |
| --- | --- | --- | --- | --- |
| Select photos or screenshots | Available | Available | Expo Image Picker; user selects media | Implemented |
| Take a photo | Available | Available | Camera permission requested when the user chooses Camera | Implemented |
| Import PDF | Available | Available | Expo Document Picker system UI | Implemented |
| Schedule device-local reminders | Available | Available | Expo Notifications; notification permission | Implemented; device delivery not validated in this workspace |
| Remote push reminders | Available | Available | Expo push token plus APNs/FCM/EAS configuration | Backend and client path implemented; provider/device delivery requires deployment credentials and device verification |
| PINGO Buddy animated 3D character | Available | Available | Three.js scene rendered with Expo GL | Procedural 3D rig with shared state controller; physical-device appearance depends on GPU/context support |
| Buddy motion accessibility and lifecycle | Available | Available | Reduce Motion and app/screen lifecycle events | Continuous animation pauses for Reduce Motion, background app, or hidden route |
| Buddy fallback | Available | Available | Native vector views | Used for compact chat avatars and when the GL context is unavailable; web uses the same fallback |
| Share content from another app | Not available | Not available | Android Sharesheet / iOS Share Extension | Not implemented |
| Read or create calendar events | Not available | Not available | Android Calendar Provider / iOS EventKit | Not implemented |
| Search contacts | Not available | Not available | Android Contacts Provider / iOS Contacts or system picker | Not implemented |
| Read location or create location reminders | Not available | Not available | OS location permission and platform location APIs | Not implemented |
| Open supported external apps | Not available | Not available | Android intents / iOS URL schemes and Universal Links | Not implemented |
| Voice input and speech output | Not available | Not available | Speech recognition and text-to-speech APIs | Not implemented |
| Widgets, app shortcuts, quick settings, Siri/App Intents | Not available | Not available | Native platform integrations | Not implemented |

PINGO does not request these unavailable permissions during onboarding. Add each capability only with a narrow purpose, a progressive permission explanation, and a platform-specific test. Accessibility services must not be used to automate other applications.

The 3D Buddy is built locally from procedural Three.js geometry; it does not download a model or call an external rendering service. The image in `mobile/assets/mascot/reference/` is retained as design reference material and is not included in the app's active rendering path. Runtime render quality and performance have not been measured on a physical Android or iOS device in this workspace.
