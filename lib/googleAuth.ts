import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { supabase } from './supabase';

export const configureGoogleSignIn = () => {
    GoogleSignin.configure({
        webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
        offlineAccess: true,
    });
};

export const signInWithGoogle = async () => {
    try {
        // Step 1: Check if Google Play Services are available
        await GoogleSignin.hasPlayServices();

        // Step 2: Trigger the Google Sign-In flow
        const userInfo = await GoogleSignin.signIn();

        // Step 3: Get the ID token from Google
        // Extract the token safely
        const idToken = userInfo.data?.idToken;
        if (!idToken) {
            throw new Error('No ID token received from Google');
        }

        // Step 4: Send the token to Supabase
        const { data, error } = await supabase.auth.signInWithIdToken({
            provider: 'google',
            token: idToken,
        });

        if (error) {
            throw error;
        }

        return { success: true, user: data.user };

    } catch (error: any) {
        console.error('Google Sign-In Error:', error);
        return { success: false, error: error.message };
    }
};

export const signOutFromGoogle = async () => {
    try {
        // Sign out from Google
        await GoogleSignin.signOut();

        // Sign out from Supabase
        await supabase.auth.signOut();

        return { success: true };
    } catch (error: any) {
        console.error('Sign-Out Error:', error);
        return { success: false, error: error.message };
    }
};

export const getCurrentUser = async () => {
    try {
        const { data: { user } } = await supabase.auth.getUser();
        return user;
    } catch (error) {
        console.error('Get User Error:', error);
        return null;
    }
};