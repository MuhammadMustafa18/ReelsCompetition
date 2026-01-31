import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeModules, NativeEventEmitter, AppState as RNAppState } from 'react-native';
import { supabase } from '../lib/supabase';

const { ReelTrackerModule } = NativeModules;
const reelEmitter = ReelTrackerModule ? new NativeEventEmitter(ReelTrackerModule) : null;

interface AppState {
    reelCount: number;
    username: string;
    userId: string | null;
    isPermissionGranted: boolean;
    checkPermissionStatus: () => Promise<void>;
    openAppSettings: () => void;
    setUsername: (name: string) => void;
    setUserId: (id: string) => void;
    syncCountWithCloud: (count: number) => Promise<void>;
    hasCompletedOnboarding: boolean;
    completeOnboarding: () => void;
    pendingLogs: string[];
    fetchUserProfile: (userId: string) => Promise<void>;
    resetAll: () => Promise<void>;
    stats: {
        hourCount: number;
        todayCount: number;
        weekCount: number;
    };
    fetchStats: () => Promise<void>;
    distributionData: any[];
    fetchDistribution: (type: 'hourly' | 'daily' | 'weekly' | 'monthly') => Promise<void>;
}

export const useStore = create<AppState>()(
    persist(
        (set, get) => {
            let syncTimeout: NodeJS.Timeout | null = null;

            const handleReelWatched = () => {
                console.log('⚡ JS RECEIVED EVENT: Reel Watched!');
                const newCount = get().reelCount + 1;
                console.log('📈 Updating State: New Count =', newCount);

                const timestamp = new Date().toISOString();
                set((state) => ({
                    reelCount: newCount,
                    pendingLogs: [...state.pendingLogs, timestamp]
                }));

                if (syncTimeout) clearTimeout(syncTimeout);

                syncTimeout = setTimeout(() => {
                    get().syncCountWithCloud(newCount);
                }, 5000);
            };

            if (reelEmitter) {
                reelEmitter.removeAllListeners('onReelWatched');
                reelEmitter.addListener('onReelWatched', () => {
                    handleReelWatched();
                });
            }

            const syncCountWithCloud = async (count: number) => {
                const { username, userId, pendingLogs } = get();
                if (!username || username === 'Player_1') return;

                // 1. Sync the total count (Lifetime)
                const payload: any = {
                    username: username,
                    reels_count: count,
                    last_updated: new Date().toISOString()
                };

                if (userId) payload.user_id = userId;

                const { error: upsertError } = await supabase
                    .from('leaderboard')
                    .upsert(payload, { onConflict: 'username' });

                if (upsertError) console.error('❌ Cloud Sync (Total) Failed:', upsertError.message);
                else console.log('✅ Cloud Sync (Total) Successful!');

                // 2. Sync the individual logs (24h/Weekly)
                if (pendingLogs.length > 0) {
                    const logsToSync = pendingLogs.map(ts => ({
                        username,
                        user_id: userId,
                        created_at: ts
                    }));

                    const { error: logError } = await supabase
                        .from('reel_logs')
                        .insert(logsToSync);

                    if (logError) {
                        console.error('❌ Reel Logs Sync Failed:', logError.message);
                    } else {
                        console.log(`✅ Synced ${pendingLogs.length} new reel logs!`);
                        set({ pendingLogs: [] });
                    }
                }
            };

            const setUsername = (name: string) => {
                set({ username: name });
                get().syncCountWithCloud(get().reelCount);
            };

            const setUserId = (id: string) => {
                set({ userId: id });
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

            RNAppState.addEventListener('change', (nextAppState) => {
                if (nextAppState === 'active') {
                    checkPermissionStatus();
                }
            });

            checkPermissionStatus();

            return {
                reelCount: 0,
                username: 'Player_1',
                userId: null,
                isPermissionGranted: false,
                hasCompletedOnboarding: false,
                pendingLogs: [],

                checkPermissionStatus,
                openAppSettings,
                syncCountWithCloud,
                setUsername,
                setUserId,
                completeOnboarding: () => set({ hasCompletedOnboarding: true }),

                fetchUserProfile: async (userId: string) => {
                    console.log('🔍 Fetching Profile for User ID:', userId);
                    const { data, error } = await supabase
                        .from('leaderboard')
                        .select('username, reels_count')
                        .eq('user_id', userId)
                        .maybeSingle();

                    if (error) {
                        console.error('❌ Error Fetching Profile:', error.message);
                        return;
                    }

                    if (data) {
                        console.log('✅ Profile Found! Restoring state:', data);
                        set({
                            username: data.username,
                            reelCount: data.reels_count,
                            hasCompletedOnboarding: true // Restore onboarding status too
                        });
                    } else {
                        console.log('ℹ️ No existing profile found for this UID.');
                    }
                },

                resetAll: async () => {
                    console.log('🧹 Performing Full App Reset...');
                    try {
                        const { signOutFromGoogle } = await import('../lib/googleAuth');
                        await signOutFromGoogle();
                        await AsyncStorage.clear();

                        // Reset store state to defaults
                        set({
                            reelCount: 0,
                            username: 'Player_1',
                            userId: null,
                            isPermissionGranted: false,
                            hasCompletedOnboarding: false,
                            pendingLogs: [],
                            stats: { hourCount: 0, todayCount: 0, weekCount: 0 },
                            distributionData: []
                        });

                        console.log('✅ App Reset Complete!');
                    } catch (error) {
                        console.error('❌ Reset Failed:', error);
                    }
                },

                stats: { hourCount: 0, todayCount: 0, weekCount: 0 },
                distributionData: [],

                fetchStats: async () => {
                    const { userId } = get();
                    if (!userId) return;

                    const oneHourAgo = new Date(Date.now() - 3600000).toISOString();
                    const todayIso = new Date(new Date().setHours(0, 0, 0, 0)).toISOString();
                    const weekIso = new Date(Date.now() - 7 * 24 * 3600000).toISOString();

                    const [h, t, w] = await Promise.all([
                        supabase.from('reel_logs').select('*', { count: 'exact', head: true }).eq('user_id', userId).gte('created_at', oneHourAgo),
                        supabase.from('reel_logs').select('*', { count: 'exact', head: true }).eq('user_id', userId).gte('created_at', todayIso),
                        supabase.from('reel_logs').select('*', { count: 'exact', head: true }).eq('user_id', userId).gte('created_at', weekIso)
                    ]);

                    set({
                        stats: {
                            hourCount: h.count || 0,
                            todayCount: t.count || 0,
                            weekCount: w.count || 0
                        }
                    });
                },

                fetchDistribution: async (type) => {
                    const { userId } = get();
                    if (!userId) return;

                    let gteDate = '';
                    const now = new Date();

                    if (type === 'hourly') gteDate = new Date(Date.now() - 24 * 3600000).toISOString();
                    else if (type === 'daily') gteDate = new Date(Date.now() - 7 * 24 * 3600000).toISOString();
                    else if (type === 'weekly') gteDate = new Date(Date.now() - 30 * 24 * 3600000).toISOString();
                    else if (type === 'monthly') gteDate = new Date(Date.now() - 365 * 24 * 3600000).toISOString();

                    const { data, error } = await supabase
                        .from('reel_logs')
                        .select('created_at')
                        .eq('user_id', userId)
                        .gte('created_at', gteDate)
                        .order('created_at', { ascending: true });

                    if (error) {
                        console.error(`❌ Distribution Fetch Error (${type}):`, error.message);
                        return;
                    }

                    if (!data || data.length === 0) {
                        console.log(`ℹ️ Distribution: No data found for ${type} (after ${gteDate})`);
                        set({ distributionData: [] });
                        return;
                    }

                    console.log(`📊 Distribution: Processing ${data.length} logs for ${type}`);

                    // Aggregate data based on type
                    const aggregated: { label: string, value: number }[] = [];
                    const map = new Map<string, number>();

                    // --- PRE-POPULATE WITH ZEROS ---
                    if (type === 'hourly') {
                        for (let i = 23; i >= 0; i--) {
                            const d = new Date(Date.now() - i * 3600000);
                            map.set(d.getHours() + ':00', 0);
                        }
                    } else if (type === 'daily') {
                        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                        for (let i = 6; i >= 0; i--) {
                            const d = new Date(Date.now() - i * 24 * 3600000);
                            const key = `${d.getDate()} ${months[d.getMonth()]}`;
                            map.set(key, 0);
                        }
                    } else if (type === 'weekly') {
                        for (let i = 3; i >= 0; i--) {
                            map.set('W' + (4 - i), 0);
                        }
                    } else if (type === 'monthly') {
                        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                        for (let i = 11; i >= 0; i--) {
                            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                            map.set(months[d.getMonth()], 0);
                        }
                    }

                    // --- FILL WITH DATA ---
                    data.forEach(log => {
                        const d = new Date(log.created_at);
                        let key = '';
                        if (type === 'hourly') key = d.getHours() + ':00';
                        else if (type === 'daily') {
                            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                            key = `${d.getDate()} ${months[d.getMonth()]}`;
                        }
                        else if (type === 'weekly') {
                            // Simple week-of-month logic for the last 30 days
                            const diffDays = Math.floor((now.getTime() - d.getTime()) / (24 * 3600000));
                            key = 'W' + (4 - Math.floor(diffDays / 7));
                        }
                        else if (type === 'monthly') {
                            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                            key = months[d.getMonth()];
                        }

                        if (map.has(key)) {
                            map.set(key, (map.get(key) || 0) + 1);
                        }
                    });

                    map.forEach((value, label) => {
                        aggregated.push({ label, value });
                    });

                    console.log(`✅ Distribution (${type}) aggregated into ${aggregated.length} bins:`, aggregated);
                    set({ distributionData: aggregated });
                }
            };
        },
        {
            name: 'reel-storage',
            storage: createJSONStorage(() => AsyncStorage),
            partialize: (state) => ({
                username: state.username,
                reelCount: state.reelCount,
                hasCompletedOnboarding: state.hasCompletedOnboarding,
                userId: state.userId,
                pendingLogs: state.pendingLogs,
            }),
        }
    )
);