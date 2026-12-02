# ServiceMetrik SA App — Deployment & Setup

#npm run docker:build (production) => Argo (restart).

npm run dev = local setup=> port 8081



## 1. Required Credentials & Access

| Service | Credential | Where to Get It | Used By |
|---------|-----------|----------------|---------|
| Firebase | google-services.json | Firebase Console → Project Settings → Android app | Mobile |
| Firebase | Service Account JSON | Firebase Console → Project Settings → Service accounts → Generate new private key | Backend |
| Firebase | Web API Key | Firebase Console → Project Settings → General | Mobile (.env) |
| Backend API | URL | https://servicemetrik.popularconsult.com or local http://127.0.0.1:3000 | Mobile (.env) |
| PlateRecognizer | API Token | https://platerecognizer.com → Dashboard → API Tokens | Mobile (.env) |
| DigitalOcean Spaces | Access Key + Secret Key | DigitalOcean → API → Spaces Keys | Backend (.env) |
| PostgreSQL | Host, Port, Username, Password, Database | Your database provider | Backend (.env) |
| Sentry | DSN | https://sentry.io → Project Settings → Client Keys | Backend (.env) |
| EAS | Expo Account | https://expo.dev → sign up | Mobile builds + OTA |
| Google Play Console | Developer Account | https://play.google.com/console | Mobile release |

---

## 2. Local Environment Setup

### 2.1 Backend (service_metrik_backend)

**Prerequisites:** Node.js v20+ (LTS), npm, PostgreSQL (local or remote).

**Steps:**

1. Clone the repository and navigate to the project directory.
2. Run `npm install` to install dependencies.
3. Copy `.env.example` to `.env` and fill in the values (see Environment Variables section below).
4. Ensure PostgreSQL is running and the database exists.
5. Start the development server with `npm run dev`. This starts the Express server with hot reload (ts-node-dev) on port 3000.
6. Verify by opening `http://localhost:3000/health` in a browser.

**Useful commands:**
- `npm run dev` — Start with hot reload (development)
- `npm run build` — Compile TypeScript to JavaScript
- `npm run start` — Start the compiled build (production)
- `npm run typecheck` — TypeScript type checking
- `npm run lint` — ESLint

### 2.2 Mobile App (sa-mobile-servicemetrik)

**Prerequisites:** Node.js v20+, npm, Expo CLI (`npm install -g expo-cli` or use `npx expo`), Android Studio (for emulator) or a physical Android device, Xcode (for iOS simulator, macOS only).

**Steps:**

1. Clone the repository and navigate to the project directory.
2. Run `npm install` to install dependencies.
3. Copy `.env.example` to `.env` and fill in the values (see Environment Variables section below).
4. Start the Metro bundler with `npx expo start`.
5. Press `a` to open on Android emulator, or `i` for iOS simulator.
6. For a physical device, scan the QR code shown in the terminal with the Expo Go app (or see USB setup below).

**Useful commands:**
- `npx expo start` — Start Metro bundler
- `npx expo start --clear` — Clear Metro cache and start
- `npx expo run:android` — Build and run on Android
- `npx expo run:ios` — Build and run on iOS (macOS only)
- `npm run type-check` — TypeScript type checking
- `npm run lint` — ESLint
- `npm run validate` — type-check + lint combined

### 2.3 Physical Android Device via USB (No WiFi)

When the development machine and the device are not on the same WiFi network, or when the device cannot reach the backend at localhost, use adb reverse tunneling.

**Steps:**

1. Connect the Android device via USB and enable USB debugging in Developer Options.
2. Run `adb reverse tcp:8081 tcp:8081` to forward the Metro bundler port.
3. Run `adb reverse tcp:3000 tcp:3000` to forward the backend API port.
4. Set `EXPO_PUBLIC_API_URL=http://127.0.0.1:3000` in the mobile app's `.env` file.
5. Start the backend with `npm run dev` (on port 3000).
6. Start the mobile app with `npx expo start` and open on the device.
7. The device's 127.0.0.1 now maps to the development machine's localhost via the USB tunnel.

**Verifying connectivity:** The mobile app logs the API URL in development mode. If the backend is unreachable, the app shows an OfflineBanner. You can also check `http://127.0.0.1:3000/health` from the device's browser to confirm the tunnel works.

### 2.4 Environment Variables

**Mobile (.env):**

| Variable | Purpose |
|----------|---------|
| EXPO_PUBLIC_FIREBASE_API_KEY | Firebase Web API key |
| EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN | Firebase auth domain |
| EXPO_PUBLIC_FIREBASE_PROJECT_ID | Firebase project ID |
| EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET | Firebase storage bucket |
| EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID | Firebase messaging sender ID |
| EXPO_PUBLIC_FIREBASE_APP_ID | Firebase app ID |
| EXPO_PUBLIC_API_URL | Backend API URL (e.g., https://servicemetrik.popularconsult.com or http://127.0.0.1:3000) |
| EXPO_PUBLIC_PLATE_RECOGNIZER_TOKEN | PlateRecognizer.io API token |

**Backend (.env):**

| Variable | Purpose |
|----------|---------|
| PORT | Server port (default 3000) |
| NODE_ENV | development or production |
| CORS_ORIGIN | Allowed origins (use * for development) |
| DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD, DB_DATABASE | PostgreSQL connection |
| FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY | Firebase Admin SDK |
| S3_ACCESS_KEY, S3_SECRET_KEY | DigitalOcean Spaces |
| SENTRY_DSN | Sentry error monitoring |

---

## 3. EAS Build & Deployment (Mobile)

### 3.1 EAS Configuration

The app uses Expo Application Services (EAS) for builds and OTA updates. The EAS project is configured in `app.json` (projectId, runtimeVersion, updates URL) and `eas.json` (build profiles).

**Build profiles in eas.json:**

| Profile | Distribution | Output | Purpose |
|---------|-------------|--------|---------|
| development | Internal (APK) | .apk | Dev testing with dev client |
| preview | Internal (APK) | .apk | Internal testing / QA |
| production | Store (AAB) | .aab | Google Play Store release |

Each profile defines environment variables (EXPO_PUBLIC_*) that are baked into the build.

### 3.2 EAS Login

Before running any EAS commands, log in with `npx eas-cli login`. Verify with `npx eas-cli whoami`. Logout with `npx eas-cli logout`.

### 3.3 Creating a Preview Build

Preview builds produce an APK that can be directly installed on a device (sideloaded). Use this for internal testing and QA before a production release.

1. Ensure all changes are committed.
2. Run `npx eas-cli build --platform android --profile preview`.
3. Wait for the build to complete (check status with `npx eas-cli build:list`).
4. Download the APK from the EAS dashboard (https://expo.dev → Builds → click the build → Download).
5. Transfer the APK to the device and install it. The app uses the preview profile's environment variables.

Preview builds are channel-independent by default (no channel field in the preview profile). They do not receive OTA updates unless a channel is configured.

### 3.4 Creating a Production Build

Production builds produce an AAB (Android App Bundle) for the Play Store.

1. Ensure the version and versionCode in app.json are incremented (see Version Management section).
2. Run `npx eas-cli build --platform android --profile production`.
3. Wait for the build to complete.
4. Download the AAB from the EAS dashboard, or use `npx eas-cli submit --platform android --profile production` to upload directly to Play Console.
5. In Play Console, create a new production release, upload the AAB, add release notes, and roll out.

The production profile has `"channel": "production"` configured, which means the built binary polls the production channel for OTA updates.

### 3.5 OTA Updates (JS-Only Changes)

OTA updates push a new JavaScript bundle to devices without requiring a Play Store rebuild. This works only for JS/TS changes — native module changes require a full rebuild.

**How to push an OTA update:**

1. Ensure all changes are committed and the working tree is clean.
2. Run `npx eas-cli update --channel production`. This bundles the current local JS and pushes it to the production channel.
3. Verify with `npx eas-cli update:list`. The update should appear with the correct runtime version and message.
4. Users receive the update on their next app cold launch (not while the app is in the background).

**How it works on the device:**

- The app checks for updates on every cold launch (ON_LOAD behavior, default).
- On first launch after the push: the old embedded bundle loads, the update downloads silently in the background (a few seconds).
- On the second cold launch: the new bundle is active.
- The update is tied to the runtime version (currently 1.0.7). Devices running 1.0.7 will receive it; devices on other versions will not.

**Important rules:**

- Do NOT bump version/versionCode in app.json for an OTA-only push. The runtime version must match the installed binary.
- All dependencies (expo-image, expo-image-manipulator, etc.) must already be in the binary's package.json at build time. OTA cannot add new native modules.
- The production build must have `"channel": "production"` in eas.json. If the build has no channel (check with `npx eas-cli build:list` — Channel field), OTA will not work. Fix by adding the channel and rebuilding.
- If OTA updates show 0 downloads in the EAS dashboard, check the Channel Branch Mapping in the EAS dashboard — the production channel must be mapped to the production branch.

### 3.6 Version Management

| Field | Location | Purpose |
|-------|----------|---------|
| version | app.json → expo.version | User-facing version (e.g., "1.0.7"). Shown in Play Store and app settings |
| versionCode | app.json → android.versionCode | Internal build number. Must be incremented for each Play Store release. Cannot be reused |
| runtimeVersion | app.json → runtimeVersion.policy | OTA compatibility. Policy "appVersion" means runtime = version string |

**When to bump:**

| Change Type | Bump version? | Bump versionCode? | Rebuild required? |
|-------------|--------------|--------------------|--------------------|
| JS-only (UI, logic, new components) | No | No | No (OTA) |
| Native change (new module, permission, plugin) | Yes (patch) | Yes | Yes |
| Major feature or breaking change | Yes (minor/major) | Yes | Yes |

**OTA constraint:** After bumping version, the runtime version changes. The existing installed binary (old version) will not receive the new OTA (runtime mismatch). You must do a full rebuild + release for the new version.

### 3.7 Coordinated Frontend + Backend Changes

When a feature requires both backend and mobile changes (like the dent image append feature):

1. Deploy the backend first. The new endpoint must exist before the mobile app can call it.
2. Push the mobile OTA update. The app starts calling the new endpoint on users' next cold launch.
3. If the mobile change requires a native module change, do a full build + Play Store release instead of OTA.

### 3.8 Key EAS Commands Summary

| Command | Purpose |
|---------|---------|
| npx eas-cli whoami | Check logged-in EAS account |
| npx eas-cli build:list | List recent builds (status, version, channel, commit) |
| npx eas-cli build --platform android --profile preview | Create preview APK |
| npx eas-cli build --platform android --profile production | Create production AAB |
| npx eas-cli update --channel production | Push OTA update to production channel |
| npx eas-cli update:list | List recent OTA updates |
| npx eas-cli submit --platform android --profile production | Submit production build to Play Console |
| npx eas-cli channel:list | List channels and branch mappings |
| npx eas-cli branch:list | List branches and their updates |

### 3.9 EAS Dashboard

The EAS dashboard at https://expo.dev provides: Build history (status, logs, download links), OTA update history (channels, branches, download/launch counts), Channel Branch Mapping (which channel points to which branch), and Project settings (environment variables, credentials).

---

## 4. Troubleshooting

### 4.1 OTA Update Not Appearing

1. Check `npx eas-cli update:list` — is the update on the correct channel with the correct runtime version?
2. Check `npx eas-cli build:list` — does the production build show a channel? If "none", OTA is broken. Fix by adding `"channel": "production"` to the production profile in eas.json and rebuilding.
3. Check Channel Branch Mapping in the EAS dashboard — production channel must map to production branch.
4. On the device: must be on the correct version (runtime match). Must do 2 cold launches (first downloads, second applies). Must not reinstall between launches (reinstall wipes the downloaded update).
5. If Downloads shows 0B in the EAS dashboard, no device is fetching the update — channel/branch mapping issue or the build has no channel.

### 4.2 Backend Not Reachable from Mobile

1. Local backend: ensure EXPO_PUBLIC_API_URL=http://127.0.0.1:3000 and `adb reverse tcp:3000 tcp:3000` is set.
2. Production backend: ensure EXPO_PUBLIC_API_URL=https://servicemetrik.popularconsult.com and the backend is running.
3. Check the /health endpoint: open the backend URL + /health in a browser.
4. CORS: ensure backend CORS_ORIGIN includes the mobile app's origin (usually * for mobile).

### 4.3 Build Fails

1. TypeScript errors: run `npm run type-check` locally first.
2. ESLint errors: run `npm run lint` locally first.
3. Missing env vars: check eas.json profile has all EXPO_PUBLIC_* variables.
4. EAS quota: free tier has build limits. Check https://expo.dev for usage.

### 4.4 Play Console Rejects Upload

1. Version code already used: bump versionCode to a new number.
2. Signing issues: EAS handles signing by default.
3. Target SDK: ensure the build targets the required API level (Play Console shows the requirement).

---

## 5. CI/CD

### 5.1 GitHub Actions (Mobile)

The project has a CI workflow (`.github/workflows/ci.yml`) that runs on push/PR to main/master/develop. It runs type checking (`npm run type-check`) and linting (`npm run lint`) in parallel, then a combined validation step. Builds and deployments are manual via EAS CLI — there is no automated CD pipeline for mobile.

### 5.2 Backend

Backend deployment is manual. The development workflow is `npm run dev` for local development and `npm run build` + `npm run start` for production. The production server at servicemetrik.popularconsult.com is managed separately.
