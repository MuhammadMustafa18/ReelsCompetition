import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware'; // 1. The middleware
import AsyncStorage from '@react-native-async-storage/async-storage'; // 2. The engine
import { NativeModules, NativeEventEmitter, AppState as RNAppState } from 'react-native';
import { supabase } from '../lib/supabase';

const { ReelTrackerModule } = NativeModules;
const reelEmitter = ReelTrackerModule ? new NativeEventEmitter(ReelTrackerModule) : null;

interface AppState {
    reelCount: number;
    username: string;
    isPermissionGranted: boolean;
    checkPermissionStatus: () => Promise<void>;
    openAppSettings: () => void;
    setUsername: (name: string) => void;
    syncCountWithCloud: (count: number) => Promise<void>;
    hasCompletedOnboarding: boolean; // ← Add this line

    completeOnboarding: () => void;
}

// 3. We wrap the whole store in persist(...)
export const useStore = create<AppState>()(
    persist(
        (set, get) => {
            const handleReelWatched = () => {
                const newCount = get().reelCount + 1;
                set({ reelCount: newCount });
                get().syncCountWithCloud(newCount);
            };

            if (reelEmitter) {
                // 🛑 CLEANUP: Hang up old ghost calls
                reelEmitter.removeAllListeners('onReelWatched');

                console.log('📡 Connecting to Reel Tracker...');
                reelEmitter.addListener('onReelWatched', () => {
                    handleReelWatched();
                });
            }

            const syncCountWithCloud = async (count: number) => {
                const { username } = get();
                // Safety check: Don't sync the default name
                if (!username || username === 'Player_1') return;

                const { error } = await supabase
                    .from('leaderboard')
                    .upsert({
                        username: username,
                        reels_count: count,
                        last_updated: new Date().toISOString()
                    }, { onConflict: 'username' });

                if (error) console.error('❌ Cloud Sync Failed:', error.message);
                else console.log('✅ Cloud Sync Successful!');
            };

            const setUsername = (name: string) => {
                set({ username: name });
                get().syncCountWithCloud(get().reelCount);
            };

            const checkPermissionStatus = async () => {
                if (ReelTrackerModule?.checkPermission) {
                    const isGranted = await ReelTrackerModule.checkPermission();
                    set({ isPermissionGranted: isGranted });
                }
            };

            const openAppSettings = () => {
                if (ReelTrackerModule?.openSettings) {
                    ReelTrackerModule.openSettings();
                }
            };

            // Listen for app foregrounding to re-check permissions
            RNAppState.addEventListener('change', (nextAppState) => {
                if (nextAppState === 'active') {
                    checkPermissionStatus();
                }
            });

            // Initial trigger
            checkPermissionStatus();

            return {
                reelCount: 0,
                username: 'Player_1',
                isPermissionGranted: false,
                hasCompletedOnboarding: false, // ← Add this line

                checkPermissionStatus,
                openAppSettings,
                syncCountWithCloud,
                setUsername,
                completeOnboarding: () => set({ hasCompletedOnboarding: true }),
            };
        },
        {
            name: 'reel-storage', // The name of the file on your phone
            storage: createJSONStorage(() => AsyncStorage),
            // 🔥 TRICK: Only save the username and count
            partialize: (state) => ({
                username: state.username,
                reelCount: state.reelCount,
                hasCompletedOnboarding: state.hasCompletedOnboarding,
            }),
        }
    )
);