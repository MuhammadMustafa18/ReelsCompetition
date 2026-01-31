import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 1. Pull the keys from your secret .env file
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_KEY || '';

// 2. Initialize the official Supabase Connection
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
    },
});

/**
 * LOG FOR DEBUGGING
 * This will help us catch if the keys are missing during development.
 */
if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('⚠️ Supabase URL or Key is missing from .env!');
} else {
    console.log('✅ Supabase Client Initialized with AsyncStorage');
}