# ServiceMetrik SA App — Frontend Architecture

## 1. Tech Stack

| Category | Technology | Version |
|----------|-----------|---------|
| Framework | Expo (managed/CNG) | SDK 54 |
| Runtime | React Native | 0.81.5 |
| Language | TypeScript | ~5.9.2 (strict mode) |
| Navigation | Expo Router (file-based) | ~6.0.23 |
| UI Library | Gluestack UI | ^1.1.73 |
| Auth | @react-native-firebase/auth | ^23.8.6 |
| Client State | Zustand | ^5.0.11 |
| Server State | @tanstack/react-query | ^5.90.20 |
| HTTP Client | Axios | ^1.13.5 |
| Forms | react-hook-form + Zod | ^7.71 / ^4.3 |
| Secure Storage | expo-secure-store | ~15.0.8 |
| Image Handling | expo-image, expo-image-manipulator, expo-image-picker | SDK 54 |
| Crash Reporting | @react-native-firebase/crashlytics | ^23.8.6 |
| Animations | react-native-reanimated, react-native-gesture-handler | v4 / v2.28 |
| Date Utilities | dayjs | ^1.11.19 |
| Storage | @react-native-async-storage/async-storage | ^2.2.0 |
| Network Status | @react-native-community/netinfo | 11.4.1 |

## 2. High-Level Overview

The app is a mobile tool for Service Advisors at vehicle dealerships. An SA logs in (Firebase email/password or phone OTP), searches a vehicle by license plate, views vehicle details (insurance, FC, emission, dent & paint, battery, warranty, tyre), manages leads, captures dent damage images, and tracks performance on a leaderboard.

**Data flow:** Screen → React Query Hook → Feature API Function → Axios Client (with Bearer token) → Backend REST API at `/api/mobile/*` → PostgreSQL.

**State management split:** Zustand manages client-side state (auth session, vehicle cache, lead form drafts, UI preferences). React Query manages server-side cache (vehicle details, leads, leaderboard, profile) with 5-minute stale time.

**Authentication:** Firebase Auth provides the identity. The Firebase ID token (JWT) is stored in expo-secure-store and attached to every API request via an Axios interceptor. Tokens refresh proactively every 50 minutes (checked every 60 seconds). On 401, the interceptor auto-refreshes and retries.

## 3. Project Structure

- `src/app/` — Expo Router — file-based routing
- `src/components/` — Reusable UI components
- `src/features/` — Domain-driven feature modules
- `src/services/` — External service integrations
- `src/shared/` — Shared infrastructure
- `src/screens/` — Screen components (UI logic)
- `src/hooks/` — Global custom hooks
- `src/types/` — TypeScript type definitions
- `src/store/` — Legacy Zustand barrel (redirects to app/store)
- `src/styles/` — Composite app-level styles
- `src/theme/` — Design tokens
- `src/utils/` — Utility functions
- `src/config/` — Environment configuration
- `src/widgets/` — Screen-level widget compositions

## 4. Routing (`src/app/`)

Expo Router uses the filesystem for routing. Each file in `src/app/` is a route. Grouping folders `(tabs)` and `(drawer)` define layout nesting without affecting the URL.

### 4.1 Navigation Architecture

- **Root Stack** (`_layout.tsx`)
  - `index.tsx` → Redirect: authenticated → /(tabs)/dashboard, else → /login
  - `login.tsx` → LoginScreen (no layout wrapper)
  - `signup.tsx` → SignupScreen (no layout wrapper)
  - `(drawer)/` → DrawerLayout (custom drawer: branding, stats, logout)
    - `(tabs)/` → TabLayout (3 tabs with icons)
      - `dashboard.tsx` → DashboardScreen
      - `leaderboard.tsx` → LeaderboardScreen
      - `profile.tsx` → ProfileScreen
  - `lead-editor.tsx` → LeadEditorScreen (modal-like, no tabs/drawer)
  - `vehicle-details.tsx` → VehicleDetailsScreen (modal-like, no tabs/drawer)

### 4.2 Key Layout Files

**`app/_layout.tsx` (Root Layout):** Wraps everything in ErrorBoundary → AppProviders (GluestackProvider + React Query Provider). Initializes useAuthListener (Firebase auth state) and useTokenRefresh (proactive 50-min refresh). Auth guard redirects unauthenticated users to /login and authenticated users away from auth routes.

**`app/(tabs)/_layout.tsx` (Tab Layout):** 3 tabs — Dashboard (house icon), Leaderboard (trophy icon), Profile (person icon). Uses IconSymbol for platform-aware icons.

**`app/(drawer)/_layout.tsx` (Drawer Layout):** Custom drawer content with ServiceMetrik branding, business overview stats, Dashboard nav link, and logout button. 300px wide, theme-aware. Contains (tabs) as its only drawer screen.

## 5. Screens (`src/screens/`)

| Screen | Route File | Purpose |
|--------|-----------|---------|
| **LoginScreen** | `screens/Auth/LoginScreen.tsx` | Email/password + phone OTP authentication via Firebase |
| **SignupScreen** | `screens/Auth/SignupScreen.tsx` | Registration form (display name, email, password, confirm password) |
| **DashboardScreen** | `screens/Dashboard/DashboardScreen.tsx` | License plate search (autocomplete + camera OCR via PlateRecognizer.io), odometer input, recent search history, custom drawer toggle |
| **LeaderboardScreen** | `screens/Leaderboard/LeaderboardScreen.tsx` | SA rankings with daily/weekly/monthly filters, "My Stats" banner, expandable rows with lead metrics and revenue |
| **ProfileScreen** | `screens/Profile/ProfileScreen.tsx` | User profile (avatar, email, phone, org, roles), dark mode toggle, logout |
| **VehicleDetailsScreen** | `screens/VehicleDetails/VehicleDetailsScreen.tsx` | Vehicle info, policy section (Insurance/FC/Emission), VAS section (Warranty/Battery/Tyre), damage section (existing dent images grouped by direction + "Add Damage Pics" capture UI), previous visit history. Manual mode fallback when vehicle not found |
| **LeadEditorScreen** | `screens/LeadEditor/LeadEditorScreen.tsx` | Create/edit individual leads with dynamic field rendering per submodule |

## 6. Components (`src/components/`)

### 6.1 VehicleDetailsComponents

Used exclusively by VehicleDetailsScreen:

| Component | File | Purpose |
|-----------|------|---------|
| VehicleHeader | `VehicleDetailsComponents/VehicleHeader.tsx` | Vehicle info display (registration, make, model, color, fuel type) |
| PolicyInfoSection | `VehicleDetailsComponents/PolicyInfoSection.tsx` | Insurance, FC, Emission cards with expiry dates and status badges |
| VASInfoSection | `VehicleDetailsComponents/VASInfoSection.tsx` | Extended Warranty, Battery, Tyre cards with health/status |
| DamageInfoSection | `VehicleDetailsComponents/DamageInfoSection.tsx` | Dent images grouped by direction (Front/Right/Left/Back), damage badges, full-screen zoom modal. "+ Damage Pics" button toggles ImageCaptureGrid. Hidden for Confirmed/Converted leads |
| ImageCaptureGrid | `VehicleDetailsComponents/ImageCaptureGrid.tsx` | 4-direction camera capture with per-direction add/remove. Uses expo-image for thumbnails. Max 16 images total |
| PreviousVisitSection | `VehicleDetailsComponents/PreviousVisitSection.tsx` | Collapsible timeline of past lead batches (fetched on expand) |
| DamageImageCard | `VehicleDetailsComponents/DamageImageCard.tsx` | Single damage image card (exported but currently unused — superseded by grouped rendering) |

### 6.2 LeadForm

Modular form builder for all lead types:

| Component | File | Purpose |
|-----------|------|---------|
| LeadForm | `LeadForm/LeadForm.tsx` | Main form orchestrator — renders correct fields based on submodule |
| InsuranceFields | `LeadForm/InsuranceFields.tsx` | Insurance provider, FP/TP expiry dates, protect toggle |
| ExpiryDateFields | `LeadForm/ExpiryDateFields.tsx` | Expiry date fields for FC, Emission, Extended Warranty |
| DentFields | `LeadForm/DentFields.tsx` | Dent subtype selector + image capture |
| BatteryFields | `LeadForm/BatteryFields.tsx` | Battery health (Good/Fair/Poor) + voltage |
| TyreFields | `LeadForm/TyreFields.tsx` | Tyre condition (New/Good/Fair/Poor) + brand |

### 6.3 Other Components

| Category | Contents |
|----------|----------|
| `Button/` | Reusable button (variants: primary, outline, link; sizes; loading state) |
| `Input/` | Form input with icons, validation, variants |
| `SearchInput/` | Debounced search input with autocomplete dropdown |
| `DentImageModal.tsx` | Full-screen zoomable dent image viewer with pinch/double-tap/pan gestures |
| `FloatingToast/` | Toast notification overlay |
| `StatusBadge/` | Lead status badge with color coding |
| `VehicleCard/` | Card for vehicle data in search results |
| `Skeleton/` | Skeleton loading placeholders (DashboardSkeleton, VehicleDetailsSkeleton) |
| `Loader/` | Activity indicator spinner |

## 7. Feature Modules (`src/features/`)

Domain-driven architecture. Each feature contains `api/`, `hooks/`, `components/`, and types.

### 7.1 Auth Feature (`features/auth/`)

**Components:** AuthHeader (logo), AuthTabSelector (email/phone toggle), EmailLoginForm, PhoneLoginForm

**Hooks:** useEmailLogin (email/password sign-in), usePhoneLogin (phone OTP flow: send, verify, resend)

### 7.2 Vehicles Feature (`features/vehicles/`)

**API layer (`api/`):**

| File | Functions | Endpoint |
|------|-----------|----------|
| `details.api.ts` | getVehicleDetailsByRegistration, getVehicleHistory | GET /mobile/leads/by-vehicle/:reg, GET .../history |
| `search.api.ts` | searchVehicles | GET /mobile/vehicles/search |
| `leads.api.ts` | createManualVehicleLead, updateLeadStatus, getRecommendedLeads | POST /mobile/leads/by-vehicle/manual/:reg, PUT /mobile/leads/:id |
| `images.api.ts` | uploadManualDentImages, uploadDentImagesToLead | POST /mobile/leads/manual-dent-upload/:reg, POST /mobile/leads/:id/dent-images |

**Hooks:** useVehicleSearch, useVehicleDetails, useVehicleHistory, useRecentSearches, usePlateScanner, useRecommendedLeads (dead), useCreateManualVehicleLead, useUpdateLeadStatus, useUploadDentImages (dead)

### 7.3 Leaderboard Feature (`features/leaderboard/`)

**API:** getLeaderboard(period), getBranchStats(), getUserStats()

**Hooks:** useLeaderboard(period), useBranchStats(), useUserStats()

**Types:** LeaderboardEntry, LeaderboardResponse, Period, BranchStats, UserStats

## 8. Services (`src/services/`)

| Service | File | Purpose |
|---------|------|---------|
| Auth API | `auth.api.ts` | Firebase auth: signIn, signUp, signOut, resetPassword, getCurrentUser, onAuthStateChanged, getCurrentUserToken, refreshUserToken, sendPhoneOTP, verifyPhoneOTP |
| Firebase | `firebase.ts` | Firebase instance wrappers: getFirebaseAuth, getCurrentUser, getIdToken |
| Lead API | `leadApi.ts` | Lead CRUD: checkLeadExists, createLead, updateLead, deleteLead, uploadDentImages |
| Profile API | `profileApi.ts` | getProfile — fetches current user's profile |
| Token Service | `token.service.ts` | JWT lifecycle: saveToken, loadToken, clearToken, isTokenExpired, shouldRefreshToken (10-min buffer), decodeTokenExpiry. Uses expo-secure-store |
| Plate Recognizer | `plateRecognizer.ts` | License plate OCR: sends camera image to PlateRecognizer.io API, returns highest-confidence result |

## 9. Shared Infrastructure (`src/shared/`)

### 9.1 API Layer (`shared/api/`)

**`client.ts` (Axios Instance):** Base URL from EXPO_PUBLIC_API_URL + "/api". 15-second timeout. Request interceptor reads token from Zustand store and attaches Bearer header. Response interceptor auto-unwraps response.data. On 401, attempts token refresh with concurrent request queuing; falls back to logout on failure. Typed helpers: http.get, http.post, http.put, http.patch, http.delete.

**`endpoints.ts` (Single Source of Truth):** Defines all API paths under API_ENDPOINTS — profile, vehicles (search, byPlate), leads (all, check, recommended, byVehicle, history, createManual, byId, dentImages, uploadDent), modules, leaderboard, branchStats, userStats.

**`queryClient.ts` (React Query):** staleTime 5 min, gcTime 10 min, 2 query retries, 1 mutation retry, no refetchOnWindowFocus, yes refetchOnReconnect. Query keys organized by domain: auth, vehicles, leads, modules, leaderboard.

### 9.2 Shared Components (`shared/components/`)

ErrorBoundary (crash recovery), OfflineBanner (network status), layout primitives (Container, Screen, Header, EmptyState, ErrorState, LoadingState), ui primitives (Badge, Button, Card, Input, Modal, Spinner), skeletons (DashboardSkeleton, VehicleDetailsSkeleton).

### 9.3 Error Handling (`shared/utils/errorHandler.ts`)

ErrorType enum: NETWORK, UNAUTHORIZED, FORBIDDEN, NOT_FOUND, SERVER, VALIDATION, TIMEOUT, UNKNOWN. classifyError maps Axios errors to ClassifiedError with user-friendly messages. handleError shows Alert with optional Retry. VehicleDetailsScreen uses classifyError to trigger manual mode on 404/5xx.

## 10. State Management (`src/app/store/`)

Zustand v5 with persist middleware + AsyncStorage. Four slices:

**Auth Slice (`slices/authSlice.ts`):** State: user, token, tokenExpiry, isAuthenticated, isLoading. Actions: setUser, setToken, setAuth, setLoading, logout, clearUser, clearToken. Persisted: user, isAuthenticated (token in expo-secure-store).

**Vehicle Slice (`slices/vehicleSlice.ts`):** State: searchQuery, searchResults, cachedVehicles (keyed by reg number). Actions: setSearchQuery, setSearchResults, cacheVehicle, getCachedVehicle, clearCache.

**Lead Slice (`slices/leadSlice.ts`):** State: currentLead, formCache (1-hour TTL), stagedDentImages. Actions: setCurrentLead, cacheForm, getCachedForm, clearFormCache, addDentImage, removeDentImage, clearDentImages.

**UI Slice (`slices/uiSlice.ts`):** State: theme (light/dark/system), isDrawerOpen, activeModal, modalData, toasts, isGlobalLoading. Actions: setTheme, toggleTheme, drawer/modal controls, toast management, global loading. Persisted: theme only.

## 11. Hooks (`src/hooks/`)

| Hook | File | Purpose |
|------|------|---------|
| useAuth | `useAuth.ts` | Auth state + actions (login, register, logout) |
| useAuthListener | `useAuth.ts` | Firebase auth state listener, initializes on app start |
| useTokenRefresh | `useTokenRefresh.ts` | Proactive token refresh: polls every 60s, refreshes within 10 min of expiry |
| useLeadForm | `useLeadForm.ts` | Lead form state management + validation + payload preparation |
| useDebounce | `useDebounce.ts` | Debounce hook for search input |
| use-color-scheme | `use-color-scheme.ts` | System color scheme detection (platform-aware) |

## 12. Styles & Theming

### 12.1 Design Tokens (`src/theme/`)

| File | Exports |
|------|---------|
| `colors.ts` | Light/dark color palettes (brand, text, background, border, semantic, leadStatus, leadType) |
| `typography.ts` | Font families, sizes, weights, line heights |
| `spacing.ts` | Spacing scale (xs, sm, md, lg, xl, 2xl) + BorderRadius presets |

### 12.2 App Styles (`src/styles/`)

| File | Exports |
|------|---------|
| `colors.ts` | AppColors — full light/dark color config objects |
| `typography.ts` | TextStyles, FontSizes, FontWeights |
| `spacing.ts` | Spacing, BorderRadius, Dimensions |
| `shadows.ts` | Shadow presets for light/dark |
| `globalStyles.ts` | CardStyles, InputStyles, Layout, OverlayStyles |
| `useAppTheme.ts` | useAppTheme() hook — returns { colors, isDark, colorScheme } based on user preference |

### 12.3 Theme Flow

User selects theme (light/dark/system) → stored in uiSlice → useAppTheme() reads it → if 'system', detects OS preference → returns AppColors.light or AppColors.dark → components use const { colors, isDark } = useAppTheme().

## 13. Utilities (`src/utils/`)

| File | Purpose |
|------|---------|
| `constants.ts` | APP_NAME, STORAGE_KEYS, ROUTES, ERROR_MESSAGES |
| `validators.ts` | Email, password, phone, OTP, display name validators |
| `formatDate.ts` | Date formatting helpers (dayjs-based) |
| `storage.ts` | AsyncStorage wrapper (get/set/remove with JSON serialization) |
| `imageCompressor.ts` | compressImage — resizes to max 1280px, 80% JPEG via expo-image-manipulator. Used before dent image upload |
| `networkConfig.ts` | getApiUrl (resolves API URL), validateApiConnection (health check). Supports adb reverse tunneling for physical Android devices |
| `vehicleDetailsUtils.ts` | findLeadBySubmodule, getPolicyStatus, formatDate, getVASStatus |

## 14. Key Data Types (`src/types/`)

**`vehicle.ts`:** VehicleInfo, VehicleDetailsData (vehicle + batch_date + leads[]), VehicleDetailsResponse, Lead (id, lead_status, display_badge, lead_type, module, submodule, insurance?, emission?, fc?, dent?, battery?, extended_warranty?), Dent (id, subtype, dentImages[]), DentImage (id, image_url, image_direction, has_damage, dentDetails[]), Insurance, Emission, FC, ExtendedWarranty, Battery, Tyre, LeadStatus, Module, Submodule, DisplayBadge, LeadType.

**`lead.ts`:** LeadFormData, DentImageUpload, LeadTypeOption, LeadCreateRequest/Response, LeadUpdateRequest/Response, LeadCheckResult, LEAD_TYPES enum, LEAD_STATUS_OPTIONS.

**`user.ts`:** User, AuthState, LoginCredentials, SignupCredentials.

**`profile.ts`:** Profile, ProfileResponse.

## 15. Environment Configuration

**`.env` variables (all EXPO_PUBLIC_ prefixed):** FIREBASE_API_KEY, FIREBASE_AUTH_DOMAIN, FIREBASE_PROJECT_ID, FIREBASE_STORAGE_BUCKET, FIREBASE_MESSAGING_SENDER_ID, FIREBASE_APP_ID, API_URL, PLATE_RECOGNIZER_TOKEN.

**`config/env.ts`:** Centralizes env access into an env object (firebase, api, isDevelopment, isProduction) with validateEnv() that warns on missing required vars.

**EAS Build Environment:** Variables are also baked into EAS builds via eas.json build profiles (development, preview, production). Each profile defines env with the same EXPO_PUBLIC_* keys.

## 16. External Service Integrations

| Service | Where | Purpose |
|---------|-------|---------|
| Firebase Auth | `services/auth.api.ts` + `firebase.ts` | Email/password + phone OTP authentication. JWT used for all API requests |
| Firebase Crashlytics | `@react-native-firebase/crashlytics` | Crash reporting (production) |
| PlateRecognizer.io | `services/plateRecognizer.ts` | License plate OCR from camera image on Dashboard |
| Backend REST API | `shared/api/client.ts` | All data operations (vehicles, leads, images, leaderboard, profile) |
| DigitalOcean Spaces | Backend only (not direct from mobile) | Dent image storage. Mobile uploads via multipart to backend |
| Expo Updates (EAS) | `expo-updates` in app.json | OTA JS bundle updates (channel: production) |

## 17. Known Dead Code

| Code | Location | Status |
|------|----------|--------|
| checkLeadExists() | `services/leadApi.ts` | Defined, never called. No backend route |
| getRecommendedLeads() | `features/vehicles/api/leads.api.ts` | Defined, never called. No backend route |
| useRecommendedLeads | `features/vehicles/hooks/` | Defined, never called |
| uploadDentImages() | `services/leadApi.ts` | Different multipart format than endpoint expects. Not used |
| DamageImageCard | `components/VehicleDetailsComponents/` | Exported, never imported |
| useUploadDentImages | `features/vehicles/hooks/` | Defined, never used |
| LeadEditor "Add Lead" flow | `VehicleDetailsScreen.tsx` | Commented out |

## 18. Improvement Scope

### 18.1 Testing

- **No test coverage exists.** The project has Jest configured (`npm run test`) but zero test files. Every screen, hook, service, and component is untested.
- **Priority targets:** API client interceptors (token refresh, 401 retry), error classification, auth hooks (useAuth, useTokenRefresh), VehicleDetailsScreen manual-mode fallback logic, ImageCaptureGrid state management.
- **Recommended approach:** React Native Testing Library for component/hook tests, Jest mocks for Axios/Firebase, MSW (Mock Service Worker) for API-level integration tests.
- **E2E:** Consider Detox or Maestro for critical flows (login → vehicle search → dent capture → upload).

### 18.2 Error Handling & Resilience

- **Crashlytics integration is partial.** The package is installed but error reporting to Crashlytics from the error handler is marked only for small functionalities.
- **No global error boundary feedback.** The ErrorBoundary at the root catches React crashes but shows a generic fallback. Could show a "restart app" button or auto-recover.
- **No retry UI on failed image uploads.** If dent image upload fails, the user sees an Alert but must manually re-capture and re-upload. Could queue failed uploads for retry.

### 18.3 Performance

- **Image compression happens at upload time**, not at capture time. Could compress immediately after capture to reduce memory footprint of staged images.
- **PreviousVisitSection uses a nested ScrollView** inside the outer screen ScrollView. This can cause scroll jank on Android. Should be replaced with a FlatList or the inner ScrollView should be removed (cards rendered directly in the outer scroll).
- **No skeleton loading for DamageInfoSection.** When expanding the damage section, images load without a skeleton placeholder, causing layout shift.
- **VehicleDetailsScreen refetches on every focus** (useFocusEffect). For vehicles with many dent images, this re-decodes all images. Could add conditional refetch (only if data is stale).
