import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { Trophy, Shield, Settings } from 'lucide-react-native';
import GoogleSignInButton from './GoogleSignInButton';
import { getCurrentUser } from '../../lib/googleAuth';
import { useStore } from '../../store/useStore';


interface OnboardingFlowProps {
    visible: boolean;
    onComplete: () => void;
    onOpenSettings: () => void;
}

export default function OnboardingFlow({ visible, onComplete, onOpenSettings }: OnboardingFlowProps) {
    const [currentStep, setCurrentStep] = useState(0);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const fetchUserProfile = useStore(state => state.fetchUserProfile);
    const setUserId = useStore(state => state.setUserId);

    // Inside app/components/OnboardingFlow.tsx (around line 21)
    useEffect(() => {
        if (visible) {
            setIsAuthenticated(false);

            checkAuthStatus();
        }
    }, [visible]); // Make sure [visible] is in these brackets!

    const checkAuthStatus = async () => {
        console.log("🔍 Onboarding: Checking Auth...");
        const user = await getCurrentUser();
        if (user) {
            setIsAuthenticated(true);
            setUserId(user.id);
            console.log("🔐 Link established: User ID saved to store:", user.id);

            // Check if user has a profile in the database
            await fetchUserProfile(user.id);
        } else {
            setIsAuthenticated(false);
            console.log("👋 Onboarding: No user found, showing Sign In.");
        }
    };

    const steps = [
        {
            icon: <Trophy color="#00FF9D" size={80} />,
            title: "Welcome to Reel Competition!",
            description: "Track your Instagram Reels and compete with friends in weekly challenges.",
        },
        {
            icon: <Shield color="#00FF9D" size={80} />,
            title: "We Need a Special Permission",
            description: "To count your Reels automatically, we need Accessibility access. Don't worry—we can't see what you watch, just that you swiped!",
        },
        {
            icon: <Settings color="#00FF9D" size={80} />,
            title: "Let's Set It Up!",
            description: "Tap the button below to open Settings, then:\n\n1. Find 'Reel Competition App'\n2. Turn it ON\n3. Come back here!",
        },
    ];

    const handleNext = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            // Last step: Open settings
            onOpenSettings();
        }
    };

    const handleSkip = () => {
        onComplete();
    };

    return (

        <Modal visible={visible} animationType="slide" transparent={false}>
            {!isAuthenticated ? (
                <View style={styles.signInScreen}>
                    <Text style={styles.title}>Welcome to Reel Competition!</Text>
                    <Text style={styles.subtitle}>Sign in to start competing</Text>
                    <GoogleSignInButton onSignInSuccess={checkAuthStatus} />
                </View>
            ) : (
                <View style={styles.container}>
                    {/* Progress Dots */}
                    <View style={styles.dotsContainer}>
                        {steps.map((_, index) => (
                            <View
                                key={index}
                                style={[
                                    styles.dot,
                                    index === currentStep && styles.activeDot,
                                ]}
                            />
                        ))}
                    </View>

                    {/* Content */}
                    <View style={styles.content}>
                        {steps[currentStep].icon}
                        <Text style={styles.title}>{steps[currentStep].title}</Text>
                        <Text style={styles.description}>{steps[currentStep].description}</Text>
                    </View>

                    {/* Buttons */}
                    {/* Buttons */}
                    <View style={styles.buttonContainer}>
                        {currentStep === steps.length - 1 ? (
                            // Last screen: Show both "Open Settings" and "Done"
                            <>
                                <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
                                    <Text style={styles.nextButtonText}>Open Settings</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.doneButton} onPress={handleSkip}>
                                    <Text style={styles.doneButtonText}>I'll Do This Later</Text>
                                </TouchableOpacity>
                            </>
                        ) : (
                            // Other screens: Show "Next" and "Skip"
                            <>
                                <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
                                    <Text style={styles.nextButtonText}>Next</Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={handleSkip}>
                                    <Text style={styles.skipText}>Skip for now</Text>
                                </TouchableOpacity>
                            </>
                        )}
                    </View>
                </View>
                // Show rest of onboarding (username setup, permissions, etc.)
            )}

        </Modal>
    );
}

const styles = StyleSheet.create({
    signInScreen: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#000', // Black background to match your app theme
    },

    subtitle: {
        fontSize: 16,
        color: '#888', // Gray text
        marginBottom: 30,
        textAlign: 'center',
        paddingHorizontal: 20,
    },
    doneButton: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#00FF9D',
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
    },
    doneButtonText: {
        color: '#00FF9D',
        fontSize: 16,
        fontWeight: '600',
    },
    container: {
        flex: 1,
        backgroundColor: '#000',
        paddingHorizontal: 30,
        paddingVertical: 60,
        justifyContent: 'space-between',
    },
    dotsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 8,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#333',
    },
    activeDot: {
        backgroundColor: '#00FF9D',
        width: 24,
    },
    content: {
        alignItems: 'center',
        gap: 20,
    },
    title: {
        color: '#fff',
        fontSize: 28,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    description: {
        color: '#888',
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 24,
    },
    buttonContainer: {
        gap: 16,
    },
    nextButton: {
        backgroundColor: '#00FF9D',
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
    },
    nextButtonText: {
        color: '#000',
        fontSize: 18,
        fontWeight: 'bold',
    },
    skipText: {
        color: '#666',
        fontSize: 14,
        textAlign: 'center',
    },
});