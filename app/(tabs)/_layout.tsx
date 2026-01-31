import { Tabs } from 'expo-router';
import { Home, Trophy, User, Users } from 'lucide-react-native';

export default function TabLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false, // <--- Hide Default Header (Using Custom one)
                tabBarActiveTintColor: '#00FF9D',
                tabBarInactiveTintColor: '#888',
                tabBarStyle: {
                    backgroundColor: '#000',
                    borderTopColor: '#222',
                },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Profile', // <--- Renamed from "Counter"
                    tabBarIcon: ({ color }) => <User size={24} color={color} />, // Changed icon to User
                }}
            />
            <Tabs.Screen
                name="friends"
                options={{
                    title: 'Friends',
                    tabBarIcon: ({ color }) => <Users size={24} color={color} />,
                }}
            />
            <Tabs.Screen
                name="competition"
                options={{
                    title: 'Leaderboard',
                    tabBarIcon: ({ color }) => <Trophy size={24} color={color} />,
                }}
            />

        </Tabs>
    );
}