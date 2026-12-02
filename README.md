# ServiceMetrik Mobile App

A React Native mobile application built with Expo Router, featuring authentication, vehicle management, leaderboards, and user profiles.

## 🏗️ Project Structure

```
sa_mobile_servicemetrik/
├── src/                         # Main source code
│   ├── app/                     # Expo Router navigation
│   │   ├── _layout.tsx         # Root layout with auth & providers
│   │   ├── login.tsx           # Login screen route
│   │   ├── signup.tsx          # Signup screen route
│   │   ├── vehicle-details.tsx # Vehicle details route
│   │   └── (tabs)/             # Tab navigator
│   │       ├── _layout.tsx
│   │       ├── dashboard.tsx
│   │       ├── leaderboard.tsx
│   │       └── profile.tsx
│   │
│   ├── components/              # Reusable UI components
│   │   ├── Button/
│   │   ├── Input/
│   │   ├── Loader/
│   │   ├── Layout/              # ThemedText, ThemedView
│   │   └── Icon/                # Platform-specific icons
│   │
│   ├── screens/                 # Screen components
│   │   ├── Auth/                # Login, Signup
│   │   ├── Dashboard/
│   │   ├── VehicleDetails/
│   │   ├── Profile/
│   │   └── Leaderboard/
│   │
│   ├── services/                # API & external services
│   │   ├── firebase.ts          # Firebase initialization
│   │   ├── auth.api.ts          # Auth service methods
│   │   └── api.ts               # REST API client (Axios)
│   │
│   ├── store/                   # State management (Zustand)
│   │   └── authStore.ts         # Authentication state
│   │
│   ├── hooks/                   # Custom React hooks
│   │   ├── useAuth.ts           # Auth hook with Firebase
│   │   ├── use-color-scheme.ts
│   │   └── use-theme-color.ts
│   │
│   ├── utils/                   # Utility functions
│   │   ├── validators.ts        # Form validation
│   │   ├── storage.ts           # AsyncStorage wrapper
│   │   ├── formatDate.ts        # Date formatting
│   │   └── constants.ts         # App constants
│   │
│   ├── theme/                   # Design system
│   │   ├── colors.ts            # Light/dark colors
│   │   ├── typography.ts        # Fonts & text sizes
│   │   └── spacing.ts           # Spacing scale
│   │
│   ├── types/                   # TypeScript types
│   │   └── user.ts              # User interfaces
│   │
│   └── config/                  # Configuration
│       ├── env.ts               # Environment variables
│       └── queryClient.ts       # React Query config
│
├── assets/                      # Static assets
└── .env                         # Environment variables (not in git)
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Expo CLI: `npm install -g expo-cli`
- iOS Simulator (Mac) or Android Studio (for emulators)
- Firebase project (for authentication)

### Installation

1. **Clone and install dependencies**
   ```bash
   npm install
   ```

2. **Configure Firebase**

   a. Create a Firebase project at [Firebase Console](https://console.firebase.google.com)
   
   b. Enable **Email/Password Authentication**:
      - Go to Authentication > Sign-in method
      - Enable Email/Password provider
   
   c. Get your Firebase config:
      - Go to Project Settings > General
      - Under "Your apps", select Web app
      - Copy the config values
   
   d. Update `.env` file with your Firebase credentials:
   ```env
   EXPO_PUBLIC_FIREBASE_API_KEY=your-api-key
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
   EXPO_PUBLIC_FIREBASE_APP_ID=your-app-id
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Run on your platform**
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Scan QR code with Expo Go app on your device

## 📱 Features

### Authentication
- ✅ Email/password sign up
- ✅ Email/password login
- ✅ Protected routes (auto-redirect)
- ✅ Logout functionality
- ✅ Form validation
- ✅ Firebase Auth integration
- ✅ Zustand state management

### Screens
- **Login/Signup**: Authentication flows
- **Dashboard**: Main hub with quick actions
- **Vehicle Details**: Vehicle information and service history
- **Profile**: User profile with account info
- **Leaderboard**: Rankings and scores

### Tech Stack
- **Framework**: Expo SDK 54 + React Native 0.81
- **Navigation**: Expo Router (file-based routing)
- **UI Library**: Gluestack UI (components with theming)
- **Authentication**: Firebase Auth
- **State Management**: Zustand
- **Data Fetching**: React Query (configured, ready to use)
- **HTTP Client**: Axios
- **Storage**: AsyncStorage
- **TypeScript**: Full type safety
- **Theme**: Light/dark mode support

## 🔧 Development

### Key Concepts

**Path Aliases**
```typescript
import { Button } from '@/components/Button';
import { useAuth } from '@/hooks/useAuth';
import { Colors } from '@/theme';
```

**Authentication Flow**
1. App starts → `useAuthListener()` in root layout
2. Firebase auth state changes → Zustand store updates
3. Navigation guard redirects based on auth state
4. Screens use `useAuth()` hook for auth actions

**Adding New Screens**
1. Create screen component in `src/screens/`
2. Add route file in `app/` that imports the screen
3. Update tab layout if it's a tab screen

**State Management**
- Use Zustand for global state (auth, app settings)
- Use React Query for server state (API data)
- Use local state (useState) for component-only state

### Available Scripts

```bash
npm start          # Start Expo dev server
npm run android    # Run on Android
npm run ios        # Run on iOS
npm run web        # Run on web
npm run lint       # Run ESLint
```

## 🔐 Environment Variables

All environment variables must be prefixed with `EXPO_PUBLIC_` to be accessible in the app.

**Required:**
- `EXPO_PUBLIC_FIREBASE_API_KEY`
- `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `EXPO_PUBLIC_FIREBASE_PROJECT_ID`

**Optional:**
- `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `EXPO_PUBLIC_FIREBASE_APP_ID`
- `EXPO_PUBLIC_API_URL`

## 📚 Next Steps

### Integrating React Query
```typescript
// In app/_layout.tsx, wrap with QueryClientProvider
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/config/queryClient';

// Wrap your app
<QueryClientProvider client={queryClient}>
  {/* Your app */}
</QueryClientProvider>
```

### Adding REST API Calls
```typescript
// src/services/vehicleApi.ts
import { get, post } from '@/services/api';

export const getVehicles = () => get('/vehicles');
export const createVehicle = (data) => post('/vehicles', data);
```

### Creating Custom Hooks with React Query
```typescript
// src/hooks/useVehicles.ts
import { useQuery } from '@tanstack/react-query';
import { getVehicles } from '@/services/vehicleApi';
import { queryKeys } from '@/config/queryClient';

export function useVehicles() {
  return useQuery({
    queryKey: queryKeys.vehicles.all,
    queryFn: getVehicles,
  });
}
```

## 🎨 Theming

The app supports light and dark modes automatically. Theme colors are defined in `src/theme/colors.ts`.

**Using themed components:**
```typescript
import { ThemedText, ThemedView } from '@/components/Layout';

<ThemedView>
  <ThemedText type="title">Hello World</ThemedText>
</ThemedView>
```

## 📝 Code Conventions

- **File naming**: PascalCase for components (`LoginScreen.tsx`), camelCase for utilities (`validators.ts`)
- **Component exports**: Named exports with barrel files (`index.ts`)
- **TypeScript**: Strict mode enabled, all types defined
- **Imports**: Absolute imports using `@/` path alias
- **Styling**: StyleSheet API with theme constants

## 🚨 Known Issues

- **Firebase Persistence**: Currently using web SDK. For production React Native apps, consider migrating to `@react-native-firebase` packages for better native persistence and performance.

## 📖 Resources

- [Expo Documentation](https://docs.expo.dev)
- [Expo Router](https://docs.expo.dev/router/introduction/)
- [Gluestack UI](https://gluestack.io)
- [Firebase Auth](https://firebase.google.com/docs/auth)
- [Zustand](https://github.com/pmndrs/zustand)
- [React Query](https://tanstack.com/query)

## 📄 License

Private project

---

Built with ❤️ using Expo and React Native
