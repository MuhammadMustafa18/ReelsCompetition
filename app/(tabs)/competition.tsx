import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, ActivityIndicator } from 'react-native';
import { supabase } from '../../lib/supabase';
import { Trophy, Medal, Hash } from 'lucide-react-native';

interface LeaderboardItem {
    id: string;
    username: string;
    reels_count: number;
}

export default function CompetitionScreen() {
    const [players, setPlayers] = useState<LeaderboardItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchLeaderboard = async () => {
        try {
            const { data, error } = await supabase
                .from('leaderboard')
                .select('*')
                .order('reels_count', { ascending: false }) // 🏆 Best players first!
                .limit(50);

            if (data) setPlayers(data);
            if (error) console.error('Error fetching leaderboard:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchLeaderboard();
    }, []);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchLeaderboard();
    }, []);

    // Helper to render the rank icon
    const getRankIcon = (index: number) => {
        if (index === 0) return <Trophy color="#FFD700" size={20} />; // Gold
        if (index === 1) return <Medal color="#C0C0C0" size={20} />;  // Silver
        if (index === 2) return <Medal color="#CD7F32" size={20} />;  // Bronze
        return <Text style={styles.rankNumber}>{index + 1}</Text>;
    };

    const renderItem = ({ item, index }: { item: LeaderboardItem; index: number }) => (
        <View style={styles.playerCard}>
            <View style={styles.rankContainer}>
                {getRankIcon(index)}
            </View>

            <View style={styles.playerInfo}>
                <Text style={styles.username}>{item.username}</Text>
                <Text style={styles.reelsText}>{item.reels_count} Reels</Text>
            </View>

            <View style={styles.pointsBadge}>
                <Text style={styles.pointsText}>{item.reels_count}</Text>
            </View>
        </View>
    );

    if (loading && !refreshing) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#00FF9D" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Trophy color="#00FF9D" size={32} />
                <Text style={styles.headerTitle}>Global Leaders</Text>
            </View>

            <FlatList
                data={players}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#00FF9D" />
                }
                ListEmptyComponent={
                    <Text style={styles.emptyText}>No champions yet. Be the first!</Text>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    centered: {
        flex: 1,
        backgroundColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 20,
        gap: 12,
    },
    headerTitle: {
        color: '#fff',
        fontSize: 28,
        fontWeight: 'bold',
    },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    playerCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#111',
        borderRadius: 20,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    rankContainer: {
        width: 40,
        alignItems: 'center',
    },
    rankNumber: {
        color: '#666',
        fontSize: 16,
        fontWeight: 'bold',
    },
    playerInfo: {
        flex: 1,
        marginLeft: 15,
    },
    username: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },
    reelsText: {
        color: '#888',
        fontSize: 14,
    },
    pointsBadge: {
        backgroundColor: 'rgba(0, 255, 157, 0.1)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
    },
    pointsText: {
        color: '#00FF9D',
        fontWeight: 'bold',
        fontSize: 14,
    },
    emptyText: {
        color: '#666',
        textAlign: 'center',
        marginTop: 100,
        fontSize: 16,
    },
});