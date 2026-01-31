# Reel Competition App - Development Log

This document tracks the "how" and "why" of the implementation, including technical hurdles and learning milestones.

---

## [2026-01-16] Step 1: Foundation & Dependencies

### Objective
Initialize the project with modern navigation and state management tools.

### Actions Taken
- **Installed Dependencies**:
  - `expo-router`: Industry-standard file-based routing.
  - `zustand`: Lightweight state for tracking Reel counts.
  - `lucide-react-native`: Icon set for a premium UI.
  - `@supabase/supabase-js`: Backend for the competition leaderboard.

### Why this approach?
- **Expo Router** was chosen over React Navigation (Standard) because it mirrors how web frameworks like Next.js work, making the project structure more intuitive and scalable.
- **Zustand** was selected because it's significantly less boilerplate than Redux, which is perfect for a lean counter-based app.

### Challenges Faced
- **External Tracking Feasibility**: Researched how to track Instagram Reels from outside the app. 
  - **Android**: Possible via Accessibility Services (requires native Java/Kotlin modules).
  - **iOS**: Restricted due to privacy; will likely need to rely on Time Spent or manual confirmation.
  - **Decision**: Proceed with a "Native Bridge" approach for Android to maximize learning.

### Lessons Learned
- Android Accessibility Services are powerful but restricted. They require explicit user transparency and permission.
- Bridging native code (Java) to React Native (JS) is the "pro" way to solve platform-specific limitations.

---

## [2026-01-16] Step 2: File-Based Routing & UI Foundation

### Objective
Restructure the project to use `expo-router` for navigation and establish a premium dark theme.

### Actions Taken
- **Migrated to `app/` structure**: Deleted `App.tsx` and moved logic into file-based routes.
- **Root Layout**: Created `app/_layout.tsx` to handle global providers (none yet) and the main stack.
- **Tab Navigation**: Implemented `app/(tabs)/_layout.tsx` using `Tabs` from `expo-router` for easy switching between Home and Competition.
- **Home Screen**: Drafted `app/(tabs)/index.tsx` as the user's primary dashboard.

### Why this structure?
- **(tabs)**: The parentheses in the folder name mean this folder won't show up in the URL/Route path. It's just a way to group screens that share a Tab layout.
- **_layout.tsx**: In Expo Router, this file defines how the screens in that folder are wrapped (e.g., in a Tab Bar or a Header).

### Lessons Learned
- Expo Router simplifies navigation by making the folder structure the "source of truth" for the app's screens.
- **Expo Go vs. Dev Builds**: Expo Go is perfect for UI development and learning basics. However, since we are building a custom "Accessibility Service" (Native Code), we will eventually need to switch to **Development Builds** (`npx expo run:android`) which requires a real device or emulator.

---

## [2026-01-16] Step 3: Running the App

### Objective
Visualize the UI foundation on a physical device.

### Actions Taken
- **Started Development Server**: Used `npx expo start` to generate the QR code for Expo Go.

### Why this command?
- `npx expo start`: Standard way to run apps in Expo Go. However, since the QR code isn't scanning and we **require** native code for our tracking feature, we are switching to **Development Builds**.

---

## [2026-01-16] Step 4: Pivoting to Development Builds (USB)

### Objective
Establish a robust connection between the PC and the physical device to allow for native code execution.

### Actions Taken
- **Connected via USB**: Switched from Wireless (Expo Go) to Wired (Development Build).
- **Enabled USB Debugging**: Guided the user to enable developer options.
- **Verified Connection**: Confirmed device `080663329K101782` is visible via `adb devices`.

### Why this approach?
- Our "Accessibility Service" for tracking Instagram requires us to write custom Java code. Standard **Expo Go** cannot run custom Java code; only a **Development Build** (`npx expo run:android`) can. 

### Lessons Learned
- When working with unique native features like Accessibility Services, it's best to start with a wired connection early to avoid network-related bundling issues.

---

## [2026-01-16] Step 5: The First Build (Gradle)

### Objective
Compile the React Native code and Android native wrappers into an APK/AAB and install it on the device.

### Actions Taken
- **Running `npx expo run:android`**: This command triggers the native Android build system (Gradle).

### What's happening behind the scenes?
- **Gradle Daemon**: A background process that stays alive to make subsequent builds much faster.
- **Dependency Resolution**: Gradle is downloading all the Android-specific libraries (like React Native, Expo modules, etc.) required to build the app.
- **Compilation**: The Java/Kotlin code in the `android` folder and the JavaScript/TypeScript code are being packaged together.

### Why does it take so long?
The first build is always the longest because it has to download hundreds of megabytes of tools and libraries. 

### Common "0%" Hurdle
- **IDLE/Evaluating settings**: During this phase, Gradle is often downloading the Android SDK components or libraries in the background. It won't show a progress bar for downloads, so it looks "stuck" at 0%.
- **Deprecation Warnings**: You'll see warnings like `kotlinOptions is deprecated`. These are normal and won't stop the build.
- **SDK location not found**: Fixed by creating `android/local.properties`.
- **NDK Installation**: Resolved after the initial long download.
- **Play Protect / Security Check**: Select "Install anyway".
- **Bundling Error: Unable to resolve ./App**: 
  - **Issue**: The project was still trying to start from `index.ts`, which was looking for the `App.tsx` file we deleted.
  - **Fix**: Updated `package.json` to use `"main": "expo-router/entry"`. This tells Expo to look in the `app/` folder instead.
  - **Cleanup**: Deleted the redundant `index.ts` file.
- **"App is not responding" (ANR) Popup**: Fixed by `adb reverse` and starting the bundler.
- **"Unable to activate keep awake" Error**: 
  - **Issue**: A common non-critical error in development builds where the app tries to prevent the screen from sleeping.
  - **Verdict**: **Not serious.** It won't crash your app. It just means your phone screen might turn off if you don't touch it. You can safely ignore this while we build.

---

## [2026-01-16] Step 6: State Management (The App's Memory)

### Objective
Create a global "Store" that remembers the number of Reels watched, even when moving between screens.

### Actions Taken
- **Creating `store/useStore.ts`**: Using Zustand to manage the `reelCount`.
- **Connecting UI to Store**: Updated `app/(tabs)/index.tsx` to use the `useStore` hook. Verified that the manual "Watch Reel" button updates the global state correctly.

---

## [2026-01-16] Step 7: The "Hard" Part - External Tracking (Android)

### Objective
Implement an Android Accessibility Service to detect when the user is watching Reels on Instagram and automatically increment the counter.

### What is an Accessibility Service?
- It's a special Android background service designed to help people with disabilities, but developers use it for "App Monitoring."
- It can "see" the screen content of other apps (like Instagram) and "listen" to events (like swiping or clicking).

### Plan for Native Modules
1. **Java Service**: Create `ReelTrackerService.java` to detect Instagram Reels.
2. **Bridge**: Create a `ReelTrackerModule.java` to send events from Java to our React Native JavaScript code.
3. **Permission**: Request the user to manually enable the service in Android Settings.

---

## [2026-01-16] Step 8: Native Configuration (The Context)

### Objective
Define what the Accessibility Service is allowed to see and which apps it should monitor.

### Actions Taken
- **Creating `accessibility_service_config.xml`**: Configuring the service to monitor Instagram and listen for window changes.
- **Modifying `AndroidManifest.xml`**: Registering the service so Android OS recognizes it as a valid Accessibility Service.

### Why separate XML?
Android requires a separate XML file to define "Service Meta-data". This is a security feature so the OS knows exactly what "powers" the service is asking for before the user enables it.
- **32-bit/armeabi-v7a Warning**: You might see a warning about Google Play requiring 64-bit versions. 
  - **Why?**: To speed up development, Expo often builds for a single architecture (32-bit) by default. 
- **Verdict**: Ignore it for now. This only matters when you want to publish to the Play Store. 
  - **The "Release" Plan**: When we are ready for the Play Store, we will run a **Release Build** (`npx expo run:android --variant release` or using EAS Build). Release builds automatically include both 32-bit AND 64-bit support to satisfy Google's requirements.

---

## Pro-Tips for Physical Device Development

- **Keep Unlocked**: Keep your phone unlocked when the build reaches 90-100%. Android often requires you to manually tap "Install" or "Open" on the screen.
- **Stay Awake**: You can enable "Stay Awake" in Developer Options so the screen doesn't turn off while the phone is charging/plugged into your PC.

---

## [2026-01-18] Step 9-12: Native Logic & Detection
1. **The "Detective" (Native Java)**: `ReelAccessibilityService.java` stays awake in the background, filtering for Instagram scroll events and ignoring the comments section.
2. **The "Telegram Pipe" (The Bridge)**: `ReelTrackerModule.java` and `ReelTrackerPackage.java` throw the swipe signal into the JavaScript world.
3. **The "Receiver" (TypeScript Store)**: `useStore.ts` listens for the signal and increments the count.

---

## [2026-01-18] Step 18: Persistent Memory (Local Storage)
- **Problem**: The app reset to "Player_1" and `reelCount: 0` every time it was closed or refreshed.
- **Solution**: Integrated `AsyncStorage` with Zustand's `persist` middleware.
- **Result**: The app now has a "Long-Term Memory." It saves the username and reel count to the phone's disk, ensuring the data survives app restarts.

---

## [2026-01-18] Step 19: Global Sync (The Cloud Bridge)
- **Tool**: Supabase (PostgreSQL + Realtime).
- **Implementation**: Created a `leaderboard` table with a `UNIQUE` constraint on `username`.
- **Logic**: Every time a Reel is watched, the app performs an `upsert` (Update or Insert) to the cloud.
- **Result**: Local counts are now mirrored in a global database, allowing for cross-device competitions and a public leaderboard.

---

## [2026-01-18] Step 20: Troubleshooting native dependencies
- **NPM Conflict**: Encountered a peer dependency clash with React 19. Resolved using `--legacy-peer-deps`.
- **Icon Rendering**: Fixed a bundle crash caused by missing `react-native-svg` (required by `lucide-react-native`).

---

## [2026-01-18] Step 21: Real-time Leaderboard UI
- **Objective**: Create a visual dashboard to motivate users with local and global rankings.
- **Implementation**: Created `app/(tabs)/competition.tsx` using `FlatList` and Supabase custom queries (sorted by `reels_count`).
- **Result**: Players can now see themselves on a "Podium" and see real-time updates from other users.

---

## [2026-01-18] Step 22: Roadmap for Launch & Usability
- **Onboarding**: Identified the need for a 'Permission Guide' screen to explain the sensitive Accessibility requirement to new users.
- **EAS Build**: Planned the transition from local dev-clients to standalone APKs using Expo Application Services.
- **Play Store**: Documented the "20 Testers" and "Privacy Policy" requirements for a production release.
- **Competition Logic**: Outlined the "Weekly Reset" requirement to keep the game engaging.

## Roadmap: From Dev Build → Friends → Play Store
Here's the complete journey:

Phase 1: Create a Shareable APK (EAS Build) 📦
Right now, your app only works on your phone because it's connected to your PC. To share it with friends, we need to create a standalone APK.

Step 1: Install EAS CLI
Run this command in your terminal:

bash
npm install -g eas-cli
Why? EAS (Expo Application Services) is Expo's cloud build service. It compiles your app into a real APK that works on any Android phone.

Step 2: Login to Expo
bash
eas login
You'll need an Expo account (free). If you don't have one, create it at expo.dev.

Step 3: Configure EAS
bash
eas build:configure
This creates a file called eas.json in your project. It's the config for your builds.

Step 4: Build a Preview APK
bash
eas build -p android --profile preview
What happens:

Your code is uploaded to Expo's servers
They compile it into an APK (takes ~10-15 minutes)
You get a download link to share with friends!
Why "preview"? This creates an APK optimized for testing (faster builds, includes dev tools). Later, we'll use --profile production for the Play Store.

Phase 2: Testing with Friends 🧪
Share the link: Send the download link to your friends
They install it: They download the APK and install it (they'll need to allow "Install from Unknown Sources")
Collect feedback: See if tracking works, if onboarding is clear, etc.
Phase 3: Play Store Preparation 🏛️
Before you can publish to the Play Store, you need:

1. Google Play Developer Account
Cost: $25 (one-time fee)
Sign up at: play.google.com/console
2. Privacy Policy (REQUIRED for Accessibility Service)
Since your app uses Accessibility permissions, Google requires a privacy policy.

Easy solution:

Create a simple page on GitHub Pages (free)
I can give you a template privacy policy to use
3. The "20 Testers" Rule
Google's new policy requires:

20 people to test your app
For 14 consecutive days
Before you can make it public
How to do this:

Create a "Closed Testing" track in Play Console
Add 20 email addresses (friends, family, classmates)
They download and use the app for 2 weeks
After 14 days, you can publish publicly
4. App Store Listing
You'll need:

App name: "Reel Competition" (or whatever you choose)
Description: What the app does
Screenshots: 2-8 screenshots of your app
Feature graphic: A banner image (1024x500px)
App icon: Already have this!
Phase 4: Production Build & Launch 🎊
Once you've completed testing:

bash
eas build -p android --profile production
This creates a production-ready AAB (Android App Bundle) that you upload to the Play Store.

## Google Auth Implementation Roadmap
Here's what we need to do:

Phase 1: Supabase Setup (Backend)
Enable Google OAuth in Supabase
Go to your Supabase dashboard
Navigate to Authentication > Providers
Enable Google
Get your OAuth credentials from Google Cloud Console
Update the Leaderboard Table
Add a user_id column (this will be the unique ID from Google)
Remove the username uniqueness constraint (users can have same display names, but different IDs)
Phase 2: React Native Setup (Frontend)
Install Dependencies
bash
npx expo install @supabase/supabase-js expo-auth-session expo-crypto
Create Login Screen
Replace the username modal with a "Sign in with Google" button
Handle the OAuth flow
Update Store Logic
Store the user_id from Google
Use user_id instead of username for syncing
Phase 3: Testing & Polish
Test login flow
Handle edge cases (logout, account switching)
Update UI to show Google profile picture


## What is a Callback?
A callback function is a function that you pass as an argument to another function, and it gets called (executed) later.

Simple analogy:

You order food (call a function)
You give the restaurant your phone number (pass a callback)
When food is ready, they call you (execute the callback)

---

## [2026-01-23] Step 23: The Social Layer (Friends & Real-time)

### Objective
Implement a social system allowing users to search for friends, send requests, and see updates instantly.

### Actions Taken
- **Added Friends Tab**: Created `app/(tabs)/friends.tsx` and updated the layout to include a new "Friends" section.
- **Username Search**:
  - Implemented a search bar that queries the Supabase `leaderboard` table using the `ilike` filter for case-insensitive partial matching.
- **Friend Request Mechanism**:
  - **Supabase Schema**: Created a `friend_requests` table to track `sender_id`, `receiver_id`, and `status` ('pending', 'accepted', 'rejected').
  - **Logic**: Implemented fetching for incoming requests, outgoing requests, and finalized friendships.
  - **Two-Step Fetch**: Pivoted to a two-step process (fetching IDs first, then usernames) to bypass Supabase join relationship errors.

### Why this approach?
- **Two-Step Fetching**: We initially tried to use a SQL join (`leaderboard:sender_id`), but it failed because the database didn't have established foreign key relationships. The manual merge method is more reliable and doesn't require complex DB changes.
- **Real-time Subscriptions**: Used `supabase.channel()` to listen for any change on the `friend_requests` table. This removes the need for "Pull to Refresh" and makes the app feel premium.

### Challenges Faced
- **Duplicate Key Error**: Encountered a React crash because some mapped items had `null` IDs. 
  - **Fix**: Added fallback keys like `key={user.user_id || index}`.
- **Auth Reset Redirect**: After a dev reset, the app stayed on the home screen as `Player_1`.
  - **Fix**: Updated `HomeScreen` and `OnboardingFlow` to listen for the store's "Onboarding Status" and force a re-check of Supabase authentication.

### Lessons Learned
- **Database "Shouting"**: Real-time only works if the table is added to the `supabase_realtime` publication. SQL: `alter publication supabase_realtime add table friend_requests;`.
- **State Reactivity**: Local states in components (like `isAuthenticated`) must be explicitly reset when the global app state (Zustand/Supabase) changes.

---

## What is a "Two-Step Fetch"?
Instead of asking the database to "Join" two tables together (which requires strict relationships), we:
1. Ask Table A for the list of IDs (e.g., "Give me all my friend requests").
2. Ask Table B for the names of those IDs (e.g., "Give me the usernames for these 5 IDs").
3. Merge the data in JavaScript.
**Result**: Slower than a join, but 100% bug-proof and easier to debug.
