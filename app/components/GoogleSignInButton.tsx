import { useState } from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { signInWithGoogle } from '../../lib/googleAuth';
interface GoogleSignInButtonProps {
    onSignInSuccess?: () => void;
}

export default function GoogleSignInButton({ onSignInSuccess }: GoogleSignInButtonProps) {
    const [loading, setLoading] = useState(false);

    const handleSignIn = async () => {
        setLoading(true);

        const result = await signInWithGoogle();

        setLoading(false);

        if (result.success) {
            console.log('✅ Signed in successfully!', result.user);
            // TODO: Navigate to main app or username setup
            onSignInSuccess?.();
        } else {
            Alert.alert('Sign-In Failed', result.error || 'Unknown error');
        }
    };

    return (
        <TouchableOpacity
            style={styles.button}
            onPress={handleSignIn}
            disabled={loading}
        >
            {loading ? (
                <ActivityIndicator color="#fff" />
            ) : (
                <Text style={styles.buttonText}>Sign in with Google</Text>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    button: {
        backgroundColor: '#4285F4', // Google blue
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 48,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});