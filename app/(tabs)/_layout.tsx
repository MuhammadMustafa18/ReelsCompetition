import { Tabs } from 'expo-router';
import { Home, Trophy, User } from 'lucide-react-native';

export default function TabLayout() {
    return (
        <Tabs
            screenOptions={{
                tabBarActiveTintColor: '#00FF9D', // Premium Neon Green
                tabBarInactiveTintColor: '#888',
                tabBarStyle: {
                    backgroundColor: '#000', // Deep Black
                    borderTopColor: '#222',
                },
                headerStyle: {
                    backgroundColor: '#000',
                },
                headerTintColor: '#fff',
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Counter',
                    tabBarIcon: ({ color }) => <Home size={24} color={color} />,
                }}
            />
            <Tabs.Screen
                name="competition" // This must match the filename we create next
                options={{
                    title: 'Leaderboard',
                    tabBarIcon: ({ color }) => <Trophy size={24} color={color} />,
                }}
            />

        </Tabs>
    );
}