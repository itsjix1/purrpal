# PurrPal | أليف

A friendly, bilingual cat-care companion: daily check-ins, health records, routines and a safety guide, all working offline first.

<table>
  <tr>
    <th>Today</th>
    <th>My cat</th>
    <th>Routines &amp; stats</th>
    <th>Safety</th>
    <th>Today (Arabic)</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/today.png" alt="Today screen with care progress, streak and quick-care buttons" width="180"></td>
    <td><img src="docs/screenshots/my-cat.png" alt="My cat screen with profile and weight history" width="180"></td>
    <td><img src="docs/screenshots/routines-stats.png" alt="Routines checklist and weekly consistency chart" width="180"></td>
    <td><img src="docs/screenshots/safety.png" alt="Safety guide listing safe and toxic foods and plants" width="180"></td>
    <td><img src="docs/screenshots/today-ar.png" alt="Today screen in Arabic with right-to-left layout" width="180"></td>
  </tr>
</table>

## Download

Get the latest Android APK from **[Releases](https://github.com/itsjix1/purrpal/releases/latest)**.

1. Download `purrpal-v1.0.0.apk` on your Android phone.
2. Open it and allow your browser or file manager to install unknown apps when Android asks.
3. Tap **Install**.

## Features

- **Today:** care progress ring, daily streak, one-tap quick care (meal, litter, play, water, grooming), a mood check-in with a note, and a 7-day chart.
- **My cat:** multiple cat profiles with photo, age, weight and neutered status; weight history you can edit or delete; vaccines and prevention reminders; a health log for symptoms, vet visits and behavior.
- **Routines & stats:** an editable daily and weekly checklist with weekly and monthly consistency charts.
- **Safety:** a searchable guide to safe and toxic foods, plants and household items, with tips and links to ASPCA and VCA sources.
- **Arabic and English:** full translations, right-to-left layout and localized numbers and dates. Switch language from any screen.
- **Optional extras:** Google sign-in, private cloud backup and restore, an opt-in community of cat profiles, and a nearby vets and pet stores finder built on OpenStreetMap.

## Tech stack

| Area | Tools |
| --- | --- |
| App | Expo SDK 58, React Native 0.88, React 19, TypeScript (strict) |
| Local storage | `@react-native-async-storage/async-storage` |
| Backend (optional) | Supabase: Postgres with row-level security, Auth (Google OAuth with PKCE), Storage |
| Device | `expo-location`, `expo-image-picker`, `expo-web-browser`, `expo-auth-session` |
| Maps data | OpenStreetMap Overpass and Nominatim APIs |
| i18n | JSON translation files for English and Arabic, RTL-aware layout |
| Builds | EAS Build (Android APK) |
| Quality | ESLint (`eslint-config-expo`), `tsc --noEmit` |

## Local-first data and optional cloud backup

Everything you enter is saved on the device with AsyncStorage, so the app works fully offline with no account. Signing in is optional and only needed for cloud features.

When you sign in with Google, you can make a **manual, private backup** of your care data to Supabase and restore it later on any device. Backups are protected by row-level security so only you can read them. Local photo paths are left out of backups. Without Supabase settings, the app still works and simply shows that cloud setup is needed.

## Privacy by design

- **Public profile is off by default.** Sharing a cat profile with the community and sharing an approximate location are two separate opt-in switches.
- **Public profiles are minimal:** nickname, cat name and breed, an optional bio and avatar. Health logs, weight history, vet records and addresses are never shared.
- **Coarse location only.** Location is requested only when you use a nearby feature, and is read at balanced (not GPS-level) accuracy. Nearby-owner matching stores only a rounded region code (a grid of about 4 km), never your coordinates, and other users only see an approximate distance. You can also search by area name without granting location access at all.
- **You stay in control:** block profiles, hide community entries, and turn sharing off at any time, which removes your public profile.
- **No secrets in the app.** The app uses only the Supabase publishable key; service-role keys and OAuth client secrets never ship in the client.

## Project structure

```
App.tsx                 App shell: tab state, layout, navigation bar and editor modal
src/
  screens/              One screen per tab: Today, Cat, Routines, Safety
  components/           Card, Header, Section, Pill, Metric, TabBar, EditorModal, ProfileExtras
  hooks/                useAppData (load and save), useEditorModal (add and edit forms)
  lib/                  storage, supabase, auth, cloudSync, location, care stats, photo, safety guide data
  i18n/                 en.json, ar.json, locale context and RTL helpers
  model.ts              Data types and sample data
  theme.ts, styles.ts   Colors and shared styles
supabase/schema.sql     Tables, row-level security policies and functions
docs/screenshots/       README images
```

## Run locally

Requirements: Node.js LTS and npm.

```bash
npm install
npx expo start
```

Then open the app in Expo Go, an Android emulator or a web browser (press `w`). Google sign-in needs a development build (`npx expo run:android` or `eas build --profile development`) because Expo Go cannot register the app's `purrpal://` redirect.

To enable the optional cloud features:

1. Create a Supabase project and copy `.env.example` to `.env`.
2. Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
3. Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL editor.
4. Enable the Google provider in Supabase Auth and add `purrpal://auth/callback` to the allowed redirect URLs.
5. Restart Expo.

Checks:

```bash
npx tsc --noEmit
npx expo lint
npx expo export --platform android
```

The safety guide is general information, not veterinary advice. For suspected poisoning or urgent symptoms, contact a veterinarian right away.

## License

[MIT](LICENSE) © 2026 Taha Ammar
