# PurrPal (أليف)

An Expo + React Native + TypeScript cat-care app for iOS and Android. It keeps the original four-tab navigation and warm pastel card design, with local-first care tracking and optional cloud/community features.

## Run locally

1. Install Node.js LTS and npm.
2. Run `npm install` in this folder.
3. Run `npx expo start` and open in Expo Go or a simulator. Use a development build for native Google OAuth testing; Expo Go cannot provide the required production OAuth redirect behavior.

## Local-first features

- **Today:** daily progress, streak, meal/litter/play/water/grooming check-ins, mood and note, and a seven-day chart.
- **My cat:** editable multi-cat profiles, local photos, weight history, vaccines/prevention, and dated health/behavior logs.
- **Routines & stats:** editable daily/weekly checklist and week/month completion trends.
- **Safety:** searchable, category-filtered guide and translated cat-care tips.
- **English and Arabic:** centralized `en.json` / `ar.json`, mirrored layout, localized labels and numbers.
- **Persistence:** app data is stored in AsyncStorage and remains usable offline. Reset restores a Luna sample cat and default data.

## Optional cloud setup

1. Create a Supabase project and copy `.env.example` to `.env`.
2. Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to the project values. Never put a Google client secret or Supabase service-role key in the app.
3. Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL editor.
4. Enable Google as an OAuth provider in Supabase. In Google Cloud, use the Supabase project's OAuth callback (`https://<project-ref>.supabase.co/auth/v1/callback`). In Supabase **Authentication → URL Configuration → Redirect URLs**, add the exact native redirect `purrpal://auth/callback`. `app.json` already declares the `purrpal` scheme. Create or rebuild an iOS/Android development build after changing the scheme; Expo Go does not register this app-specific callback.
5. Restart Expo after changing environment values.

When cloud credentials are absent, Google sign-in and cloud backup report that setup is needed; guest data continues to work locally. Cloud backup is a manual, private backup of care data. Local device photo URIs are omitted from backups; a profile avatar is uploaded only if the user explicitly enables Public Cat Profile. Restore replaces the stored care data while retaining the app's current language.

## Community and location privacy

Public Cat Profile and approximate owner-location sharing are separate, off-by-default choices. The public profile exposes nickname, cat name/breed, optional bio, and avatar. Health logs, weight history, vet records, address, and exact owner coordinates are excluded. Nearby-owner discovery stores only a coarse region bucket and returns approximate distance, not GPS coordinates. Users can block profiles and hide community entries.

Nearby places use user-triggered OpenStreetMap/Nominatim search. Location access is requested only when the user searches nearby. Manual area search is available without GPS permission. Results link to OpenStreetMap and include attribution. The public OSM services have usage limits and are suitable for a small preview; configure a suitable hosted or commercial provider through `EXPO_PUBLIC_OVERPASS_API_URL` and `EXPO_PUBLIC_NOMINATIM_SEARCH_URL` before scaling production traffic.

## Checks

- `npx tsc --noEmit`
- `npx expo lint`
- `npx expo export --platform ios --platform android`

The safety guide is general educational information, not a substitute for veterinary advice. For suspected poisoning or urgent symptoms, contact a veterinarian or animal poison service promptly.
