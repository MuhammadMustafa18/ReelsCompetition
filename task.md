# Task: Develop Reel Competition App

## Phase 1: Native Tracking (Android)
- [x] Configure `AndroidManifest.xml` for Accessibility Service
- [x] Create `accessibility_service_config.xml`
- [x] Implement `ReelTrackerService.java` to detect reel swipes
- [x] Create `ReelTrackerModule.java` for JS bridging
- [x] Register Module in `MainApplication.kt`

## Phase 3: Leaderboard & Persistence
- [x] Set up Supabase project & Table
- [x] Initialize Supabase Client (.env & lib/supabase.ts)
- [x] Implement Sync & Leaderboard
  - [x] Add `syncCountToCloud` to `useStore.ts`
  - [x] Implement Username Setup UI (Modal)
  - [x] Fix `username` Unique Constraint in SQL
  - [x] Fix "Ghost Syncing" (Cleanup Logic)
  - [x] Implement Local Persistence (AsyncStorage)
  - [x] Create Leaderboard screen
  - [x] Add Pull-to-Refresh functionality

## Phase 4: Making it Usable (Onboarding & UX)
- [x] Fix missing `react-native-svg` dependency
- [ ] Permission Guide: UI to explain WHY we need Accessibility
- [ ] Implement "Weekly Reset" logic (Phase 4 Goal)
- [ ] "No Activity" Empty states for Leaderboard
- [ ] Add animations for count increments
- [ ] Optimization for background tracking stability

## Phase 5: Distribution (Sharing the App)
- [ ] Set up Expo Application Services (EAS)
- [ ] Create a "Release" APK for testing
- [ ] Play Store Requirements (20 Testers, Dev Account)
- [ ] Privacy Policy (Required for Accessibility Service)
