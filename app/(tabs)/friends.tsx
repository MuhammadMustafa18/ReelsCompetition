import React, { use, useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity } from 'react-native';
import { Search, Users, UserPlus } from 'lucide-react-native';
import { Colors, Spacing, BorderRadius } from '../../constants/theme';
import { supabase } from '../../lib/supabase';
import { useStore } from '../../store/useStore'; // Import your store
export default function FriendsScreen() {
    const { userId } = useStore()
    const [searchQuery, setSearchQuery] = useState('')
    const [results, setResults] = useState<any[]>([])
    const [isSearching, setIsSearching] = useState(false);
    const [pendingRequests, setPendingRequests] = useState<any[]>([]);
    const [sentRequests, setSentRequests] = useState<any[]>([]);

    const [friends, setFriends] = useState<any[]>([]);
    // 🛠️ FIX: Changed 'reciever_id' to 'receiver_id'
    const fetchFriends = async () => {
        if (!userId) return;
        const { data, error } = await supabase
            .from('friend_requests')
            .select(`
            id,
            sender_id,
            receiver_id,
            sender:sender_id (username),
            receiver:receiver_id (username)
        `)
            .eq('status', 'accepted')
            .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`);
        if (!error && data) {
            // This logic picks the user that ISN'T you from the request
            const friendsList = data.map(req =>
                req.sender_id === userId ? req.receiver : req.sender
            );
            setFriends(friendsList);
        }
    };
    // Single useEffect for initial load and Realtime setup
    useEffect(() => {
        if (!userId) return;

        // Initial Fetch
        fetchSentRequests();
        fetchRequests();
        fetchFriends();

        // Real-time Subscription
        const channel = supabase
            .channel('friend-changes')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'friend_requests',
                },
                () => {
                    console.log('🔄 Real-time update: Refreshing lists...');
                    fetchSentRequests();
                    fetchRequests();
                    fetchFriends();
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [userId]);
    const respondToRequest = async (requestId: string, newStatus: 'accepted' | 'rejected') => {
        const { error } = await supabase.from('friend_requests').update({ status: newStatus }).eq('id', requestId)
        if (!error) {
            fetchRequests(); // Refresh the list
        }
    }
    const fetchSentRequests = async () => {
        if (!userId) return;

        // 1. Get raw requests
        const { data: requests, error } = await supabase
            .from('friend_requests')
            .select('id, receiver_id')
            .eq('sender_id', userId)
            .eq('status', 'pending');

        if (error || !requests) {
            console.error('❌ Sent Requests Error:', error?.message);
            return;
        }

        // 2. Fetch the usernames for those receivers
        const receiverIds = requests.map(r => r.receiver_id);
        const { data: userProfiles } = await supabase
            .from('leaderboard')
            .select('user_id, username')
            .in('user_id', receiverIds);

        // 3. Merge them manually
        const mapped = requests.map(req => ({
            ...req,
            leaderboard: userProfiles?.find(p => p.user_id === req.receiver_id)
        }));

        setSentRequests(mapped);
    }
    const fetchRequests = async () => {
        if (!userId) return;

        // 1. Get raw requests
        const { data: requests, error } = await supabase
            .from('friend_requests')
            .select('id, sender_id')
            .eq('receiver_id', userId)
            .eq('status', 'pending');

        if (error || !requests) {
            console.error('❌ Received Requests Error:', error?.message);
            return;
        }

        // 2. Fetch the usernames for those senders
        const senderIds = requests.map(r => r.sender_id);
        const { data: userProfiles } = await supabase
            .from('leaderboard')
            .select('user_id, username')
            .in('user_id', senderIds);

        // 3. Merge them manually
        const mapped = requests.map(req => ({
            ...req,
            leaderboard: userProfiles?.find(p => p.user_id === req.sender_id)
        }));

        setPendingRequests(mapped);
    }

    const sendFriendRequest = async (receiverId: string) => {
        const { error } = await supabase.from('friend_requests').insert({
            sender_id: userId,
            receiver_id: receiverId,
            status: 'pending'
        })
        if (error) {
            console.error('Error sending request:', error.message);
            alert('Request already sent or failed!');
        } else {
            alert('Friend request sent!');
            // Optionally clear search results or update button state
        }
    }

    const handleSearch = async (text: string) => {
        setSearchQuery(text)
        if (text.length < 3) {
            setResults([]);
            return;
        }
        setIsSearching(true);
        const { data, error } = await supabase.from('leaderboard').select('user_id, username, reels_count').ilike('username', `%${text}%`).limit(10)
        if (!error && data) {
            setResults(data);
        }
        setIsSearching(false);
    }
    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Friends</Text>
            </View>

            <View style={styles.searchContainer}>
                <View style={styles.searchBar}>
                    <Search size={20} color={Colors.textMuted} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search username..."
                        placeholderTextColor={Colors.textMuted}
                        value={searchQuery} // Add this
                        onChangeText={handleSearch} // This triggers the function as you type
                    />

                </View>
                {results.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Search Results</Text>
                        {results.map((user, index) => (
                            <View key={user.user_id || `search-${index}`} style={styles.userCard}>
                                <Text style={styles.usernameText}>{user.username}</Text>
                                <TouchableOpacity style={styles.addButton} onPress={() => sendFriendRequest(user.user_id)}>
                                    <Text style={styles.addButtonText}>Add</Text>
                                </TouchableOpacity>
                            </View>
                        ))}
                    </View>
                )}
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <UserPlus size={20} color={Colors.primary} />
                        <Text style={styles.sectionTitle}>Sent Requests</Text>
                    </View>

                    {sentRequests.length > 0 ? (
                        sentRequests.map((request, index) => (
                            <View key={request.id || `sent-${index}`} style={styles.userCard}>
                                <Text style={styles.usernameText}>
                                    {request.leaderboard?.username || 'Unknown'}
                                </Text>

                            </View>
                        ))
                    ) : (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyText}>No sent requests</Text>
                        </View>
                    )}
                </View>
                {/* --- FRIEND REQUESTS --- */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <UserPlus size={20} color={Colors.primary} />
                        <Text style={styles.sectionTitle}>Friend Requests</Text>
                    </View>

                    {pendingRequests.length > 0 ? (
                        pendingRequests.map((request, index) => (
                            <View key={request.id || `req-${index}`} style={styles.userCard}>
                                <Text style={styles.usernameText}>
                                    {request.leaderboard?.username || 'Unknown'}
                                </Text>
                                <View style={{ flexDirection: 'row' }}>
                                    <TouchableOpacity
                                        style={[styles.addButton, { backgroundColor: Colors.primary, marginRight: 8 }]}
                                        onPress={() => respondToRequest(request.id, 'accepted')}
                                    >
                                        <Text style={styles.addButtonText}>Accept</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.addButton, { backgroundColor: Colors.danger }]}
                                        onPress={() => respondToRequest(request.id, 'rejected')}
                                    >
                                        <Text style={styles.addButtonText}>Reject</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ))
                    ) : (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyText}>No pending requests</Text>
                        </View>
                    )}
                </View>

                {/* --- MY FRIENDS --- */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Users size={20} color={Colors.secondary} />
                        <Text style={styles.sectionTitle}>My Friends</Text>
                    </View>

                    {friends.length > 0 ? (
                        friends.map((friend, index) => (
                            <View key={friend.user_id || `friend-${index}`} style={styles.userCard}>
                                <Text style={styles.usernameText}>{friend.username}</Text>
                                <Text style={{ color: Colors.textMuted }}>Friend</Text>
                            </View>
                        ))
                    ) : (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyText}>You haven't added any friends yet</Text>
                        </View>
                    )}
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    userCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: Colors.cardBackground,
        padding: Spacing.md,
        borderRadius: BorderRadius.md,
        marginBottom: Spacing.sm,
    },
    usernameText: {
        color: Colors.textMain,
        fontSize: 16,
        fontWeight: '500',
    },
    addButton: {
        backgroundColor: Colors.primary,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.sm,
    },
    addButtonText: {
        color: '#000',
        fontWeight: 'bold',
    },
    container: {
        flex: 1,
        backgroundColor: Colors.background,
        paddingTop: 60,
    },
    header: {
        paddingHorizontal: Spacing.lg,
        marginBottom: Spacing.md,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: Colors.textMain,
    },
    searchContainer: {
        paddingHorizontal: Spacing.lg,
        marginBottom: Spacing.lg,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.cardBackground,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: BorderRadius.md,
        borderWidth: 1,
        borderColor: '#222',
    },
    searchInput: {
        flex: 1,
        marginLeft: Spacing.sm,
        color: Colors.textMain,
        fontSize: 16,
    },
    content: {
        paddingHorizontal: Spacing.lg,
    },
    section: {
        marginBottom: Spacing.xl,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: Colors.textMain,
        marginLeft: Spacing.sm,
    },
    emptyState: {
        backgroundColor: Colors.cardBackground,
        padding: Spacing.xl,
        borderRadius: BorderRadius.lg,
        alignItems: 'center',
        justifyContent: 'center',
        borderStyle: 'dashed',
        borderWidth: 1,
        borderColor: '#333',
    },
    emptyText: {
        color: Colors.textMuted,
        fontSize: 14,
    },
});
