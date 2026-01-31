import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, ActivityIndicator, TouchableOpacity, Image } from 'react-native';
import { supabase } from '../../lib/supabase';
import { Trophy, Medal, Crown, Users } from 'lucide-react-native';
import { Colors, Spacing, BorderRadius } from '../../constants/theme';
import SectionHeader from '../components/ui/SectionHeader';
import { useStore } from '../../store/useStore';

interface LeaderboardItem {
    id: string;
    username: string;
    reels_count: number;
}

export default function CompetitionScreen() {
    const { userId } = useStore();
    const [players, setPlayers] = useState<LeaderboardItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [activeTab, setActiveTab] = useState<'worldwide' | 'friends'>('worldwide');
    const [timeFilter, setTimeFilter] = useState<'24h' | 'weekly' | 'lifetime'>('lifetime');

    const fetchLeaderboard = async (currentFilter: '24h' | 'weekly' | 'lifetime', type: 'worldwide' | 'friends' = activeTab) => {
        try {
            setLoading(true);
            let table = 'leaderboard';
            if (currentFilter === '24h') table = 'leaderboard_24h';
            else if (currentFilter === 'weekly') table = 'leaderboard_weekly';

            let query = supabase.from(table).select('*');

            // --- FRIENDS FILTERING ---
            if (type === 'friends' && userId) {
                // 1. Get all accepted friend requests
                const { data: friendData } = await supabase
                    .from('friend_requests')
                    .select('sender_id, receiver_id')
                    .eq('status', 'accepted')
                    .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`);

                if (friendData) {
                    // 2. Extract friend IDs (and include ourselves)
                    const friendIds = friendData.map(req =>
                        req.sender_id === userId ? req.receiver_id : req.sender_id
                    );
                    friendIds.push(userId); // Show ourselves too!

                    query = query.in('user_id', friendIds);
                } else {
                    // No friends? Just show ourselves
                    query = query.eq('user_id', userId);
                }
            }

            const { data, error } = await query
                .order('reels_count', { ascending: false })
                .limit(50);

            if (data) {
                const formattedData = data.map((item: any) => ({
                    id: item.user_id || item.id || `temp-${Math.random()}`,
                    username: item.username,
                    reels_count: item.reels_count
                }));
                setPlayers(formattedData);
            }
            if (error) console.error('Error fetching leaderboard:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchLeaderboard(timeFilter, activeTab);
    }, [timeFilter, activeTab, userId]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchLeaderboard(timeFilter);
    }, [timeFilter]);

    const getRankIcon = (index: number) => {
        if (index === 0) return <Crown color={Colors.gold} fill={Colors.gold} size={24} />;
        if (index === 1) return <Medal color="#C0C0C0" size={24} />;
        if (index === 2) return <Medal color="#CD7F32" size={24} />;
        return <Text style={styles.rankNumber}>{index + 1}</Text>;
    };

    const renderItem = ({ item, index }: { item: LeaderboardItem; index: number }) => (
        <View style={[
            styles.playerCard,
            index < 3 && styles.topThreeCard
        ]}>
            <View style={styles.rankContainer}>
                {getRankIcon(index)}
            </View>

            <View style={[styles.avatar, { borderColor: index === 0 ? Colors.gold : Colors.locked }]}>
                <Text style={styles.avatarText}>{item.username.charAt(0).toUpperCase()}</Text>
            </View>

            <View style={styles.playerInfo}>
                <Text style={[styles.username, index === 0 && { color: Colors.gold }]}>{item.username}</Text>
                <Text style={styles.reelsText}>Joined 2025</Text>
            </View>

            <View style={styles.xpContainer}>
                <Text style={styles.xpText}>{item.reels_count} XP</Text>
            </View>
        </View>
    );

    if (loading && !refreshing) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Leaderboard</Text>
            </View>

            <View style={styles.toggleContainer}>
                <TouchableOpacity
                    style={[styles.toggleButton, activeTab === 'worldwide' && styles.activeToggle]}
                    onPress={() => setActiveTab('worldwide')}
                >
                    <Text style={[styles.toggleText, activeTab === 'worldwide' && styles.activeToggleText]}>Worldwide</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.toggleButton, activeTab === 'friends' && styles.activeToggle]}
                    onPress={() => setActiveTab('friends')}
                >
                    <Text style={[styles.toggleText, activeTab === 'friends' && styles.activeToggleText]}>Friends</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.timeFilterContainer}>
                {(['24h', 'weekly', 'lifetime'] as const).map((filter) => (
                    <TouchableOpacity
                        key={filter}
                        style={[styles.timeFilterButton, timeFilter === filter && styles.activeTimeFilter]}
                        onPress={() => setTimeFilter(filter)}
                    >
                        <Text style={[styles.timeFilterText, timeFilter === filter && styles.activeTimeFilterText]}>
                            {filter === '24h' ? 'Last 24h' : filter === 'weekly' ? 'Last Week' : 'Lifetime'}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            <FlatList
                data={players}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
                }
                ListEmptyComponent={
                    <View style={{ alignItems: 'center', marginTop: 50 }}>
                        {activeTab === 'friends' ? (
                            <>
                                <Users size={48} color={Colors.locked} />
                                <Text style={styles.emptyText}>No friends competition yet.</Text>
                                <Text style={{ color: Colors.textMuted, fontSize: 12, marginTop: 8 }}>Add friends to compare stats!</Text>
                            </>
                        ) : (
                            <>
                                <Trophy size={48} color={Colors.locked} />
                                <Text style={styles.emptyText}>No rankers yet.</Text>
                            </>
                        )}
                    </View>
                }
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
    centered: {
        flex: 1,
        backgroundColor: Colors.background,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    headerTitle: {
        color: Colors.textMuted,
        fontSize: 16,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    toggleContainer: {
        flexDirection: 'row',
        marginHorizontal: Spacing.lg,
        marginBottom: Spacing.lg,
        backgroundColor: Colors.cardBackground,
        padding: 4,
        borderRadius: BorderRadius.lg,
        borderWidth: 2,
        borderColor: Colors.locked,
    },
    toggleButton: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: BorderRadius.md,
    },
    activeToggle: {
        backgroundColor: Colors.secondary,
    },
    toggleText: {
        color: Colors.textMuted,
        fontWeight: 'bold',
        fontSize: 14,
        textTransform: 'uppercase',
    },
    activeToggleText: {
        color: '#fff',
    },
    timeFilterContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: Spacing.sm,
        marginBottom: Spacing.lg,
        paddingHorizontal: Spacing.lg,
    },
    timeFilterButton: {
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: BorderRadius.sm,
        borderWidth: 1,
        borderColor: Colors.locked,
    },
    activeTimeFilter: {
        backgroundColor: Colors.secondary + '20',
        borderColor: Colors.secondary,
    },
    timeFilterText: {
        color: Colors.textMuted,
        fontSize: 12,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    activeTimeFilterText: {
        color: Colors.secondary,
    },
    listContent: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: 40,
    },
    playerCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.background,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: Colors.cardBackground,
    },
    topThreeCard: {
        backgroundColor: Colors.cardBackground,
        borderRadius: BorderRadius.md,
        padding: 12,
        marginBottom: 8,
        borderWidth: 2,
        borderColor: Colors.locked,
        borderBottomWidth: 4,
    },
    rankContainer: {
        width: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    rankNumber: {
        color: Colors.textMain,
        fontSize: 16,
        fontWeight: 'bold',
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.cardBackground,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 8,
        borderWidth: 2,
    },
    avatarText: {
        color: Colors.textMain,
        fontWeight: 'bold',
    },
    playerInfo: {
        flex: 1,
        marginLeft: 12,
    },
    username: {
        color: Colors.textMain,
        fontSize: 16,
        fontWeight: 'bold',
    },
    reelsText: {
        color: Colors.textMuted,
        fontSize: 12,
    },
    xpContainer: {
    },
    xpText: {
        color: Colors.textMain,
        fontWeight: 'bold',
        fontSize: 14,
    },
    emptyText: {
        color: Colors.textMuted,
        marginTop: 16,
        fontSize: 16,
    },
});