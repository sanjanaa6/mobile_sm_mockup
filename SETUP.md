# Quick Setup Guide

Follow these steps to get the ServiceMetrik app running:

## 1. Install Dependencies ✅
Already completed! The following packages have been installed:
- `zustand` - State management
- `@tanstack/react-query` - Data fetching and caching
- `@react-native-async-storage/async-storage` - Local storage
- `axios` - HTTP client
- `firebase` - Authentication

## 2. Configure Firebase 🔥

### Step-by-step:

1. **Create Firebase Project**
   - Go to https://console.firebase.google.com
   - Click "Add project"
   - Follow the setup wizard

2. **Enable Authentication**
   - In your Firebase project, go to **Build** > **Authentication**
   - Click "Get started"
   - Go to "Sign-in method" tab
   - Enable "Email/Password" provider
   - Click "Save"

3. **Get Web App Config**
   - Go to Project Settings (gear icon) > **General**
   - Scroll to "Your apps" section
   - Click the **Web** button (</>) to add a web app
   - Register your app with a nickname (e.g., "ServiceMetrik Web")
   - Copy the Firebase configuration object

4. **Update .env File**
   - Open the `.env` file in the project root
   - Replace the empty values with your Firebase config:

   ```env
   EXPO_PUBLIC_FIREBASE_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789012
   EXPO_PUBLIC_FIREBASE_APP_ID=1:123456789012:web:abcdef123456
   ```

   **Important**: 
   - Don't add quotes around the values
   - All values must be prefixed with `EXPO_PUBLIC_`
   - The `.env` file is already ignored in `.gitignore`

## 3. Start the App 🚀

```bash
npm start
```

Then:
- Press `i` to open iOS Simulator
- Press `a` to open Android Emulator
- Scan QR code with Expo Go app on your phone

## 4. Test Authentication 🔐

1. Run the app
2. You should see the Login screen
3. Click "Sign Up" to create a new account
4. Enter:
   - Name
   - Email
   - Password (min 6 characters)
   - Confirm password
5. Click "Sign Up"
6. You should be redirected to the Dashboard

## 5. Explore the App 📱

After logging in, you can:
- **Dashboard**: View main hub
- **Leaderboard**: See rankings (mock data)
- **Profile**: View account info and logout
- **Vehicle Details**: Navigate from dashboard

## Troubleshooting 🔧

### "Missing environment variables" warning
- Make sure your `.env` file has all required variables
- Restart the development server after editing `.env`
- Clear cache: `npm start -- --clear`

### Authentication errors
- Verify Email/Password is enabled in Firebase Console
- Check that API keys in `.env` match your Firebase project
- Ensure you're copying the **Web** app config (not iOS/Android)

### Build errors
- Clear cache: `rm -rf node_modules && npm install`
- Reset Expo cache: `npx expo start -c`
- Check that TypeScript has no errors: Check problems panel in VS Code

### Import errors
- The `@/` path alias points to `src/` folder
- Restart TypeScript server in VS Code

## Next Steps 📚

1. **Add Real Data**: Connect to your backend API in `src/services/api.ts`
2. **Integrate React Query**: Wrap app with `QueryClientProvider` in `app/_layout.tsx`
3. **Customize Theme**: Edit colors in `src/theme/colors.ts`
4. **Add More Screens**: Create components in `src/screens/` and routes in `app/`
5. **Deploy**: Use EAS Build for production apps

## Project Structure Quick Reference

```
- src/app/       → Routes (what users see in URL/navigation)
- src/screens/   → Screen components (the actual UI)
- src/components/→ Reusable UI pieces
- src/services/  → API calls and Firebase
- src/store/     → Global state (Zustand)
- src/hooks/     → Custom React hooks
- src/theme/     → Colors, spacing, fonts
```

## Important Commands

```bash
npm start              # Start dev server
npm start -- --clear   # Start with cache cleared
npm run ios            # Run on iOS
npm run android        # Run on Android
npm run lint           # Check code quality
```

## Getting Help

- Check the main [README.md](README.md) for detailed docs
- Expo docs: https://docs.expo.dev
- Firebase Auth: https://firebase.google.com/docs/auth
- Report issues to your team lead

---

**Ready to build something amazing! 🎉**
