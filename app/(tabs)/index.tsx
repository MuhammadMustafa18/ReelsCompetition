import { View, Text, StyleSheet, TouchableOpacity, Modal, TextInput, KeyboardAvoidingView, Platform, ScrollView, Image } from 'react-native';
import { useStore } from '../../store/useStore';
import { ShieldCheck, ShieldAlert, ChevronRight, Settings, Share2, Flame, Zap, Trophy, Target, Users, Lock, Edit2 } from 'lucide-react-native';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import OnboardingFlow from '../components/OnboardingFlow';
import { Colors, Spacing, BorderRadius } from '../../constants/theme';
import StatCard from '../components/ui/StatCard';
import SectionHeader from '../components/ui/SectionHeader';

// 1. Separate Modal Component
function UsernameModal({ visible, onSave }: { visible: boolean; onSave: (name: string) => void }) {
    const [tempName, setTempName] = useState('');

    const handleSave = () => {
        if (tempName.trim().length > 2) {
            onSave(tempName.trim());
        }
    };

    return (
        <Modal visible={visible} animationType="fade" transparent={true}>
            <View style={styles.modalContainer}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    style={{ width: '100%' }}
                >
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Welcome, Champion</Text>
                        <Text style={styles.modalSubtitle}>Pick a username for the global leaderboard.</Text>

                        <TextInput
                            style={styles.input}
                            placeholder="Enter username..."
                            placeholderTextColor={Colors.textMuted}
                            value={tempName}
                            onChangeText={setTempName}
                            autoFocus={true}
                            maxLength={15}
                            autoCapitalize="none"
                        />

                        <TouchableOpacity
                            style={[styles.saveButton, { opacity: tempName.length > 2 ? 1 : 0.5 }]}
                            onPress={handleSave}
                            disabled={tempName.length <= 2}
                        >
                            <Text style={styles.saveButtonText}>Start Competing</Text>
                        </TouchableOpacity>
                    </View>
                </KeyboardAvoidingView>
            </View>
        </Modal>
    );
}

export default function HomeScreen() {
    const reelCount = useStore((state) => state.reelCount);
    const isPermissionGranted = useStore((state) => state.isPermissionGranted);
    const username = useStore((state) => state.username);
    const setUsername = useStore((state) => state.setUsername);
    const openAppSettings = useStore((state) => state.openAppSettings);
    const hasCompletedOnboarding = useStore(state => state.hasCompletedOnboarding);
    const fetchStats = useStore(state => state.fetchStats);
    const fetchDistribution = useStore(state => state.fetchDistribution);
    const distributionData = useStore(state => state.distributionData);

    const [selectedPeriod, setSelectedPeriod] = useState<'hourly' | 'daily' | 'weekly'>('daily');

    const userId = useStore(state => state.userId);

    useEffect(() => {
        if (userId) fetchStats();
    }, [reelCount, userId]);

    useEffect(() => {
        if (userId) fetchDistribution(selectedPeriod);
    }, [selectedPeriod, reelCount, userId]);

    const completeOnboarding = useStore(state => state.completeOnboarding);
    const [showOnboarding, setShowOnboarding] = useState(!hasCompletedOnboarding);
    const [isModalVisible, setIsModalVisible] = useState(username === 'Player_1');
    useEffect(() => {
        // When store resets, hasCompletedOnboarding becomes false
        if (!hasCompletedOnboarding) {
            setShowOnboarding(true);
        }
    }, [hasCompletedOnboarding]);

    // Sync modal visibility with username changes
    useEffect(() => {
        setIsModalVisible(username === 'Player_1');
    }, [username]);

    const handleSaveName = (name: string) => {
        setUsername(name);
        setIsModalVisible(false);
    };

    return (
        <View style={styles.container}>
            <UsernameModal visible={isModalVisible} onSave={handleSaveName} />

            {/* --- HEADER --- */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Profile</Text>
                <TouchableOpacity onPress={() => console.log('Settings')}>
                    <Settings color={Colors.secondary} size={24} />
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                {/* --- USER PROFILE CARD --- */}
                <View style={styles.profileHeader}>
                    <View>
                        <Text style={styles.usernameText}>{username}</Text>
                        <Text style={styles.userJoinedText}>Joined October 2025</Text>
                        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                            <ShieldCheck size={20} color={Colors.primary} />
                        </View>
                    </View>
                    <View style={styles.avatarPlaceholder}>
                        <Text style={styles.avatarInitial}>{username.charAt(0).toUpperCase()}</Text>
                        <View style={styles.editIcon}>
                            <Edit2 size={12} color="#fff" />
                        </View>
                    </View>
                </View>

                {/* --- ACTION BUTTONS --- */}
                <View style={styles.actionRow}>
                    <TouchableOpacity style={styles.addFriendsButton}>
                        <Users size={20} color={Colors.secondary} style={{ marginRight: 8 }} />
                        <Text style={styles.addFriendsText}>ADD FRIENDS</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.shareButton}>
                        <Share2 size={24} color={Colors.secondary} />
                    </TouchableOpacity>
                </View>

                {/* --- ACCESSIBILITY BANNER (If needed) --- */}
                {!isPermissionGranted && (
                    <TouchableOpacity style={styles.accessibilityBanner} onPress={openAppSettings}>
                        <View style={styles.bannerIcon}>
                            <ShieldAlert color="#fff" size={32} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.bannerTitle}>Tracking Paused</Text>
                            <Text style={styles.bannerDesc}>Enable accessibility to count your reels.</Text>
                            <View style={styles.bannerButton}>
                                <Text style={styles.bannerButtonText}>ENABLE NOW</Text>
                            </View>
                        </View>
                    </TouchableOpacity>
                )}

                {/* --- OVERVIEW GRID --- */}
                <SectionHeader title="Overview" />
                <View style={styles.statsRow}>
                    <StatCard icon={Flame} title="0" subtitle="Day Streak" color={Colors.danger} />
                    <StatCard icon={Zap} title={`${reelCount * 10} XP`} subtitle="Total XP" color={Colors.gold} />
                </View>
                <View style={styles.statsRow}>
                    <StatCard icon={Flame} title="0" subtitle="Day Streak" color={Colors.danger} />
                    <StatCard icon={Zap} title={`${reelCount * 10} XP`} subtitle="Total XP" color={Colors.gold} />
                </View>

                {/* --- ANALYTICS DASHBOARD --- */}
                <SectionHeader title="Activity" />

                <View style={styles.heroTile}>
                    <View style={styles.heroInfo}>
                        <Text style={styles.heroLabel}>TODAY'S REELS</Text>
                        <Text style={styles.heroValue}>{useStore(s => s.stats.todayCount)}</Text>
                        <View style={styles.heroTrend}>
                            <Flame size={14} color={Colors.primary} />
                            <Text style={styles.heroTrendText}>Hot Streak!</Text>
                        </View>
                    </View>
                    <Target size={48} color={Colors.primary} style={styles.heroIcon} opacity={0.2} />
                </View>

                <View style={[styles.statsRow, { marginTop: Spacing.md }]}>
                    <View style={styles.statBox}>
                        <Text style={styles.statBoxValue}>{useStore(s => s.stats.hourCount)}</Text>
                        <Text style={styles.statBoxLabel}>Last Hour</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statBoxValue}>{useStore(s => s.stats.weekCount)}</Text>
                        <Text style={styles.statBoxLabel}>This Week</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statBoxValue}>{reelCount}</Text>
                        <Text style={styles.statBoxLabel}>Lifetime</Text>
                    </View>
                </View>

                {/* --- DISTRIBUTION CHART --- */}
                <View style={styles.chartContainer}>
                    <View style={styles.chartHeader}>
                        <Text style={styles.chartTitle}>Distribution</Text>
                        <View style={styles.chartTabs}>
                            {['hourly', 'daily', 'weekly'].map((t) => (
                                <TouchableOpacity
                                    key={t}
                                    onPress={() => setSelectedPeriod(t as any)}
                                    style={[styles.chartTab, selectedPeriod === t && styles.chartTabActive]}
                                >
                                    <Text style={[styles.chartTabText, selectedPeriod === t && styles.chartTabTextActive]}>
                                        {t.charAt(0).toUpperCase()}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.barScrollContent}
                    >
                        <View style={styles.barContainer}>
                            {distributionData.length > 0 ? (
                                distributionData.map((item, idx) => {
                                    const maxValue = Math.max(...distributionData.map(d => d.value), 1);
                                    const barHeight = (item.value / maxValue) * 100;
                                    return (
                                        <View key={idx} style={styles.barColumn}>
                                            <View style={[styles.bar, { height: `${Math.max(barHeight, 5)}%` }]}>
                                                {item.value > 0 && <Text style={styles.barValue}>{item.value}</Text>}
                                            </View>
                                            <Text style={styles.barLabel}>{item.label}</Text>
                                        </View>
                                    );
                                })
                            ) : (
                                <Text style={{ color: Colors.textMuted, textAlign: 'center', width: '100%', marginTop: 20 }}>
                                    No data for this period
                                </Text>
                            )}
                        </View>
                    </ScrollView>
                </View>

                {/* --- FRIENDS REELS (Placeholder) --- */}
                <SectionHeader title="Friends Reels" />
                <View style={styles.friendsCard}>
                    {[1, 2, 3, 4, 5].map((i) => (
                        <View key={i} style={styles.friendSlot}>
                            <Text style={{ color: Colors.locked, fontSize: 24 }}>+</Text>
                        </View>
                    ))}
                </View>

                {/* --- MONTHLY BADGES --- */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <SectionHeader title="Monthly Badges" />
                    <Text style={{ color: Colors.secondary, fontWeight: 'bold' }}>VIEW ALL</Text>
                </View>

                <View style={styles.badgesContainer}>
                    <View style={styles.badgeSlot}>
                        <Lock size={32} color={Colors.locked} />
                        <Text style={styles.badgeLabel}>January</Text>
                    </View>
                    <View style={styles.badgeSlot}>
                        <Lock size={32} color={Colors.locked} />
                        <Text style={styles.badgeLabel}>February</Text>
                    </View>
                    <View style={styles.badgeSlot}>
                        <Lock size={32} color={Colors.locked} />
                        <Text style={styles.badgeLabel}>March</Text>
                    </View>
                </View>

                {/* DEV RESET BUTTON */}
                <TouchableOpacity onPress={() => useStore.getState().resetAll()}>
                    <Text style={{ color: Colors.locked, textAlign: 'center', marginTop: 40 }}>Reset App (Dev)</Text>
                </TouchableOpacity>

            </ScrollView>

            <OnboardingFlow
                visible={showOnboarding && !hasCompletedOnboarding}
                onComplete={() => {
                    completeOnboarding();
                    setShowOnboarding(false);
                }}
                onOpenSettings={openAppSettings}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
        paddingTop: 50,
    },
    scrollContent: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: 40,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: Spacing.md,
        paddingHorizontal: Spacing.lg,
        position: 'relative',
    },
    headerTitle: {
        color: Colors.textMuted,
        fontSize: 16,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        flex: 1, // Push settings to right
        textAlign: 'center',
        marginLeft: 24, // Compensate for icon
    },

    // PROFILE HEADER
    profileHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.lg,
    },
    usernameText: {
        color: Colors.textMain,
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    userJoinedText: {
        color: Colors.textMuted,
        fontSize: 14,
    },
    avatarPlaceholder: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: Colors.cardBackground,
        borderWidth: 2,
        borderColor: Colors.locked,
        justifyContent: 'center',
        alignItems: 'center',
        borderStyle: 'dashed',
    },
    avatarInitial: {
        color: Colors.textMuted,
        fontSize: 24,
        fontWeight: 'bold',
    },
    editIcon: {
        position: 'absolute',
        top: 0,
        right: 0,
        backgroundColor: Colors.secondary,
        borderRadius: 12,
        padding: 4,
    },

    // ACTIONS
    actionRow: {
        flexDirection: 'row',
        gap: Spacing.md,
        marginBottom: Spacing.lg,
    },
    addFriendsButton: {
        flex: 1,
        height: 48,
        backgroundColor: Colors.cardBackground,
        borderRadius: BorderRadius.md,
        borderWidth: 2,
        borderColor: Colors.locked,
        borderBottomWidth: 4,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    addFriendsText: {
        color: Colors.secondary,
        fontWeight: 'bold',
        fontSize: 14,
        letterSpacing: 1,
    },
    shareButton: {
        width: 48,
        height: 48,
        backgroundColor: Colors.cardBackground,
        borderRadius: BorderRadius.md,
        borderWidth: 2,
        borderColor: Colors.locked,
        borderBottomWidth: 4,
        alignItems: 'center',
        justifyContent: 'center',
    },

    // ACCESSIBILITY BANNER
    accessibilityBanner: {
        backgroundColor: Colors.cardBackground,
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        borderWidth: 2,
        borderColor: Colors.danger, // Red border to catch attention
        marginBottom: Spacing.lg,
    },
    bannerIcon: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: Colors.danger,
        justifyContent: 'center',
        alignItems: 'center',
    },
    bannerTitle: {
        color: Colors.textMain,
        fontWeight: 'bold',
        fontSize: 16,
    },
    bannerDesc: {
        color: Colors.textMuted,
        fontSize: 12,
        marginVertical: 4,
    },
    bannerButton: {
        backgroundColor: '#fff',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 8,
        alignSelf: 'flex-start',
        marginTop: 4,
    },
    bannerButtonText: {
        color: '#000',
        fontWeight: 'bold',
        fontSize: 12,
    },

    // STATS GRID
    statsRow: {
        flexDirection: 'row',
        gap: Spacing.md,
    },

    // FRIENDS REELS
    friendsCard: {
        backgroundColor: Colors.cardBackground,
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderWidth: 2,
        borderColor: Colors.locked,
    },
    friendSlot: {
        width: 50,
        height: 50,
        borderRadius: 25,
        borderWidth: 2,
        borderColor: Colors.locked,
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
    },

    // BADGES
    badgesContainer: {
        flexDirection: 'row',
        gap: Spacing.md,
        marginTop: Spacing.sm,
    },
    badgeSlot: {
        flex: 1,
        backgroundColor: Colors.cardBackground,
        borderRadius: BorderRadius.md,
        height: 100,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: Colors.locked,
    },
    badgeLabel: {
        color: Colors.locked,
        marginTop: 8,
        fontWeight: 'bold',
    },

    // MODAL (Dark Theme)
    modalContainer: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'center',
        padding: Spacing.lg,
    },
    modalContent: {
        backgroundColor: Colors.background,
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        borderWidth: 2,
        borderColor: Colors.locked,
        alignItems: 'center',
    },
    modalTitle: {
        color: Colors.textMain,
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: Spacing.sm,
    },
    modalSubtitle: {
        color: Colors.textMuted,
        fontSize: 14,
        textAlign: 'center',
        marginBottom: Spacing.lg,
    },
    input: {
        width: '100%',
        backgroundColor: Colors.cardBackground,
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        color: Colors.textMain,
        fontSize: 16,
        marginBottom: Spacing.lg,
        borderWidth: 2,
        borderColor: Colors.locked,
    },
    saveButton: {
        backgroundColor: Colors.primary,
        width: '100%',
        padding: Spacing.md,
        borderRadius: BorderRadius.md,
        alignItems: 'center',
        borderBottomWidth: 4,
        borderBottomColor: Colors.primaryShadow,
    },
    saveButtonText: {
        color: '#fff', // White text on Green button
        fontSize: 16,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    heroTile: {
        backgroundColor: Colors.cardBackground,
        padding: Spacing.xl,
        borderRadius: BorderRadius.lg,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: '#222',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
    },
    heroInfo: {
        flex: 1,
    },
    heroLabel: {
        color: Colors.textMuted,
        fontSize: 12,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    heroValue: {
        color: Colors.textMain,
        fontSize: 48,
        fontWeight: '900',
        marginVertical: 4,
    },
    heroTrend: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    heroTrendText: {
        color: Colors.primary,
        fontSize: 14,
        fontWeight: '600',
    },
    heroIcon: {
        marginLeft: Spacing.md,
    },
    statBox: {
        flex: 1,
        backgroundColor: Colors.cardBackground,
        padding: Spacing.md,
        borderRadius: BorderRadius.md,
        alignItems: 'center',
        marginHorizontal: 0,
        borderWidth: 1,
        borderColor: '#111',
    },
    statBoxValue: {
        color: Colors.textMain,
        fontSize: 20,
        fontWeight: 'bold',
    },
    statBoxLabel: {
        color: Colors.textMuted,
        fontSize: 10,
        fontWeight: '600',
        marginTop: 4,
    },
    chartContainer: {
        backgroundColor: Colors.cardBackground,
        padding: Spacing.lg,
        borderRadius: BorderRadius.lg,
        marginTop: Spacing.xl,
        marginBottom: Spacing.xl,
    },
    chartHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.xl,
    },
    chartTitle: {
        color: Colors.textMain,
        fontSize: 18,
        fontWeight: 'bold',
    },
    chartTabs: {
        flexDirection: 'row',
        backgroundColor: '#111',
        borderRadius: 20,
        padding: 2,
    },
    chartTab: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 18,
    },
    chartTabActive: {
        backgroundColor: Colors.primary,
    },
    chartTabText: {
        color: Colors.textMuted,
        fontSize: 12,
        fontWeight: 'bold',
    },
    chartTabTextActive: {
        color: '#000',
    },
    barScrollContent: {
        paddingRight: Spacing.md,
    },
    barContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        height: 150,
        paddingBottom: 25,
        minWidth: '100%',
    },
    barColumn: {
        width: 45,
        alignItems: 'center',
        height: '100%',
        justifyContent: 'flex-end',
    },
    bar: {
        width: 28,
        backgroundColor: '#89CFF0',
        borderTopLeftRadius: 8,
        borderTopRightRadius: 8,
        borderBottomLeftRadius: 4,
        borderBottomRightRadius: 4,
        minHeight: 6,
    },
    barValue: {
        color: '#89CFF0',
        fontSize: 10,
        position: 'absolute',
        top: -18,
        fontWeight: 'bold',
        width: 30,
        textAlign: 'center',
    },
    barLabel: {
        color: Colors.textMuted,
        fontSize: 10,
        position: 'absolute',
        bottom: -22,
        fontWeight: '600',
        width: 45,
        textAlign: 'center',
    }
});