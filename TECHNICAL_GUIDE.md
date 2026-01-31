# How to Build: Google Auth & Native Reel Tracker (Android)

This guide documents how we implemented Google Authentication and the background Reel Tracker (Accessiblity Service) for the Reel Competition App.

---

## Part 1: Google Authentication (Supabase)

### 1. Google Cloud Console Setup
1.  Created a project in Google Cloud Console.
2.  Configured **OAuth Consent Screen** (External).
3.  Created **Credentials**:
    *   **Web Client ID:** Used for Supabase Auth (Backend verification).
    *   **Android Client ID:** Used for the Mobile App (SHA-1 fingerprint required).

### 2. Supabase Configuration
1.  Enabled **Google Provider** in Supabase Auth Settings.
2.  Added the **Web Client ID** and **Client Secret** (from Google Cloud) to Supabase.
3.  Added `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` and `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID` to `.env`.

### 3. App Implementation
*   **Library:** `@react-native-google-signin/google-signin`
*   **Logic (`lib/googleAuth.ts`):**
    *   `GoogleSignin.configure({ webClientId: ... })`
    *   `signInWithGoogle()`: Gets `idToken` from Google -> Signs in to Supabase (`signInWithIdToken`).
*   **UI (`GoogleSignInButton.tsx`):** A custom button component that triggers the flow.
*   **Onboarding (`OnboardingFlow.tsx`):** Checks if user is logged in. If yes, it links the `userId` to our Global Store (`useStore.ts`).

---

## Part 2: Native Reel Tracker (The "Magic")

Since Expo doesn't have a plugin for "Detect Instagram Swipes", we wrote **Custom Native Android Code**.

### 1. The Files (in `android/app/src/main/java/...`)
*   **`ReelTrackerService.java` (The Spy):**
    *   Extends `AccessibilityService`.
    *   Listens for `TYPE_VIEW_SCROLLED` events on the phone.
    *   **Filtering Logic:**
        *   Ignores `RecyclerView` (Comments/Chat).
        *   Only counts `ViewPager` (Reels/Stories).
    *   **Throttling:** Ignores events simpler than 1000ms apart.
*   **`ReelTrackerModule.java` (The Bridge):**
    *   Allows React Native to talk to Android.
    *   Exposes `openSettings()` to jump to Accessibility Menu.
    *   **Static Context:** Holds a static reference to the App Context so the Background Service can find "where to send the event".
*   **`ReelTrackerPackage.java` (The Registry):** Tells React Native to load our Module.

### 2. Configuration (`android/app/src/main/...`)
*   **`AndroidManifest.xml`:** Registers the Service and requests `BIND_ACCESSIBILITY_SERVICE` permission.
*   **`res/xml/accessibility_service_config.xml`:** Tells Android we want to listen to `com.instagram.android`.

---

## Part 3: The "Gotchas" (Troubleshooting)

### 1. The "Prebuild" Wipe
*   **Issue:** Running `npx expo prebuild --clean` deletes the `android` folder.
*   **Fix:** We removed `/android` from `.gitignore` so our manual native code is saved to Git and not lost.

### 2. Overcounting & Comments
*   **Issue:** One swipe = 10 events. Scrolling comments = False positives.
*   **Fix 1 (Java):** Added `SCROLL_THRESHOLD_MS` (1s limit).
*   **Fix 2 (JS):** Added strict `Date.now()` check in `useStore.ts` (2s limit).
*   **Fix 3 (Filter):** Checked `event.getClassName()` to block non-`ViewPager` events.

### 3. "ReactContext is Null"
*   **Issue:** Background service couldn't talk to JS app.
*   **Fix:** Added `public static ReactApplicationContext reactContext` to the Module so the Service can access it globally.
