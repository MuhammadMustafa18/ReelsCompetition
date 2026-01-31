import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { configureGoogleSignIn } from '../lib/googleAuth';
export default function RootLayout() {
    useEffect(() => {
        configureGoogleSignIn();
        console.log('✅ Google Sign-In configured');
    }, []);
    return (
        <>
            <StatusBar style="light" />
            <Stack>
                {/* We hide the header for the tabs because the tabs will have their own header or design */}
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            </Stack>
        </>
    );
}
