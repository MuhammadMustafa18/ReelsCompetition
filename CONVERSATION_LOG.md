# Conversation & Learning Log

This document captures the key technical discussions, questions asked by the user, and the reasoning behind our implementation choices.

## [2026-01-18] The "Local Storage Magic" (Architecture)

### Why both Local and Cloud?
The user asked why we don't just fetch from Supabase. We implemented a **"Local-First"** architecture for two reasons:
1.  **Zero Latency**: Fetching from the cloud takes 1-2 seconds. Local storage takes milliseconds. By loading locally first, the app feels "instant" and "premium."
2.  **Offline Capability**: Users can watch Reels while in a tunnel or on a bus with bad signal. Their count will still go up locally, and the sync will catch up once they are back online.

### Tech Stack for Memory:
- **AsyncStorage**: This is the literal file on the phone's disk where data is stored.
- **Zustand Persist**: This is the "Automatic Librarian." It handles the logic of reading from AsyncStorage when the app starts and writing to it whenever the state changes.

## [2026-01-18] UI Optimization & Task Management

### 1. Fixing the "Typing Flicker"
- **Problem**: The user reported screen flickering while typing their name in the Welcome Modal.
- **Diagnosis**: Every keystroke re-rendered the entire screen. On Android, `KeyboardAvoidingView` was also causing jumpy resizing.
- **Solution**: Refactored the Modal into its own isolated component (`UsernameModal`). Typing now only re-renders the popup, saving CPU and keeping the background static.

### 2. Project Organization
- **Task List**: Moved `task.md` from the internal AI brain directory to the project root for better transparency and easier access for the user.

## [2026-01-18] Permission Logic Deep Dive (Guided)

### Why is `checkPermission` so complex?
Unlike basic permissions (Camera or GPS), Accessibility Services are high-security. Android doesn't allow apps to simply check a "Yes/No" box. Instead, we have to look into the **"System Secure Settings"**—a protected database on your phone—to see if our specific service is in the "Enabled List."

### The Logic Steps:
1. **Identify**: We create a unique "Fingerprint" for our service: `PackageName/ServiceName`.
2. **Master Switch**: We check if the global Accessibility system is even turned on.
3. **The List**: We fetch a long string containing EVERY enabled service on the phone (separated by colons `:`).
4. **The Search**: We split that string and check if our Fingerprint is in there.
5. **The Reply**: We send a "True" or "False" back to the JavaScript side using a **Promise**.

---

## [2026-01-18] Scaling & Launch Roadmap

### 1. From Dev to APK (EAS Build)
The user asked how to send the app to others. We discussed **Expo Application Services (EAS)**, which allows us to create a standalone APK that doesn't depend on the local dev server.

### 2. The Play Store Procedure
- **20 Testers**: New requirement for a 14-day testing period before a public launch.
- **Privacy Policy**: Mandatory due to the use of an Accessibility Service. We'll likely host this on GitHub Pages.
- **Developer Account**: Required for the Play Store ($25 one-time fee).

### 3. Productization Focus
Instead of jumping into Figma, we decided to focus on **Internal Onboarding**. The next goal is to build a "Permission Guide" within the app to help strangers enable the Accessibility Service correctly.
