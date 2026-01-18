import { View, Text, StyleSheet, TouchableOpacity, Modal, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { useStore } from '../../store/useStore';
import { ShieldCheck, ShieldAlert, ChevronRight } from 'lucide-react-native'; // Premium icons
import { useState } from 'react'; // To handle the typing
import AsyncStorage from '@react-native-async-storage/async-storage';
import OnboardingFlow from '../components/OnboardingFlow';
// 1. Separate Modal Component to prevent background flickering
function UsernameModal({ visible, onSave }: { visible: boolean; onSave: (name: string) => void }) {
    const [tempName, setTempName] = useState('');

    const handleSave = () => {
        if (tempName.trim().length > 2) {
            onSave(tempName.trim());
        }
    };

    return (
        <Modal visible={visible} animationType="fade" transparent={true}>
            <View style={styles.modalContainer}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    style={{ width: '100%' }}
                >
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Welcome, Champion</Text>
                        <Text style={styles.modalSubtitle}>Pick a username for the global leaderboard.</Text>

                        <TextInput
                            style={styles.input}
                            placeholder="Enter username..."
                            placeholderTextColor="#666"
                            value={tempName}
                            onChangeText={setTempName}
                            autoFocus={true}
                            maxLength={15}
                            autoCapitalize="none"
                        />

                        <TouchableOpacity
                            style={[styles.saveButton, { opacity: tempName.length > 2 ? 1 : 0.5 }]}
                            onPress={handleSave}
                            disabled={tempName.length <= 2}
                        >
                            <Text style={styles.saveButtonText}>Start Competing</Text>
                        </TouchableOpacity>
                    </View>
                </KeyboardAvoidingView>
            </View>

        </Modal>
    );
}

export default function HomeScreen() {

    const reelCount = useStore((state) => state.reelCount);
    const isPermissionGranted = useStore((state) => state.isPermissionGranted);
    const username = useStore((state) => state.username);
    const setUsername = useStore((state) => state.setUsername);
    const openAppSettings = useStore((state) => state.openAppSettings);
    const hasCompletedOnboarding = useStore(state => state.hasCompletedOnboarding);
    const completeOnboarding = useStore(state => state.completeOnboarding);
    const [showOnboarding, setShowOnboarding] = useState(!hasCompletedOnboarding);

    const [isModalVisible, setIsModalVisible] = useState(username === 'Player_1');

    const handleSaveName = (name: string) => {
        setUsername(name);
        setIsModalVisible(false);
    };

    return (
        <View style={styles.container}>
            <UsernameModal
                visible={isModalVisible}
                onSave={handleSaveName}
            />

            {/* --- TOP HEADER --- */}
            <View style={styles.header}>
                <Text style={styles.usernameText}>Hi, {username} 👋</Text>
            </View>

            {/* --- STATUS BADGE --- */}
            <TouchableOpacity
                style={[
                    styles.statusBadge,
                    { backgroundColor: isPermissionGranted ? 'rgba(0, 255, 157, 0.1)' : 'rgba(255, 68, 68, 0.1)' }
                ]}
                onPress={!isPermissionGranted ? openAppSettings : undefined}
                disabled={isPermissionGranted}
            >
                {isPermissionGranted ? (
                    <ShieldCheck color="#00FF9D" size={18} />
                ) : (
                    <ShieldAlert color="#FF4444" size={18} />
                )}

                <Text style={[
                    styles.statusText,
                    { color: isPermissionGranted ? '#00FF9D' : '#FF4444' }
                ]}>
                    {isPermissionGranted ? 'Tracking Active' : 'Setup Required'}
                </Text>

                {!isPermissionGranted && <ChevronRight color="#FF4444" size={16} />}
            </TouchableOpacity>

            <Text style={styles.title}>Reels Watched Today</Text>

            <View style={styles.counterContainer}>
                <Text style={styles.counterText}>{reelCount}</Text>
                <Text style={styles.counterLabel}>REELS</Text>
            </View>

            <Text style={styles.description}>
                {isPermissionGranted
                    ? "Go to Instagram and start watching! We'll do the rest."
                    : "Tap 'Setup Required' above to enable tracking in your phone's settings."
                }
            </Text>
            <TouchableOpacity
                style={styles.resetButton}
                onPress={async () => {
                    await AsyncStorage.clear();
                    console.log('🧹 Storage cleared! Reload the app.');
                    // Force reload by setting username back to default
                    useStore.setState({ username: 'Player_1', reelCount: 0 });
                }}
            >
                <Text style={styles.resetButtonText}>🧪 Reset App (Dev Only)</Text>
            </TouchableOpacity>
            <OnboardingFlow
                visible={showOnboarding && !hasCompletedOnboarding}
                onComplete={() => {
                    completeOnboarding();
                    setShowOnboarding(false);
                }}
                onOpenSettings={openAppSettings}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    resetButton: {
        backgroundColor: '#FF3B30', // Red for danger
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 12,
        marginTop: 20,
        alignItems: 'center',
    },
    resetButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    modalContainer: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.9)',
        justifyContent: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: '#111',
        borderRadius: 30,
        padding: 30,
        borderWidth: 1,
        borderColor: '#333',
        alignItems: 'center',
    },
    modalTitle: {
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    modalSubtitle: {
        color: '#aaa',
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 30,
    },
    input: {
        width: '100%',
        backgroundColor: '#222',
        borderRadius: 15,
        padding: 15,
        color: '#fff',
        fontSize: 18,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#444',
    },
    saveButton: {
        backgroundColor: '#00FF9D',
        width: '100%',
        padding: 15,
        borderRadius: 15,
        alignItems: 'center',
    },
    saveButtonText: {
        color: '#000',
        fontSize: 18,
        fontWeight: 'bold',
    },
    header: {
        width: '100%',
        paddingHorizontal: 30,
        marginBottom: 20,
    },
    usernameText: {
        color: '#aaa',
        fontSize: 16,
    },
    container: {
        flex: 1,
        backgroundColor: '#000',
        alignItems: 'center',
        paddingTop: 60,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginBottom: 40,
        gap: 8,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    statusText: {
        fontSize: 14,
        fontWeight: '600',
    },
    title: {
        color: '#fff',
        fontSize: 24,
        fontWeight: '700',
        marginBottom: 30,
    },
    counterContainer: {
        width: 240,
        height: 240,
        borderRadius: 120,
        borderWidth: 2,
        borderColor: '#00FF9D',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#050505',
        // Subtle glow effect
        shadowColor: '#00FF9D',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    counterText: {
        color: '#00FF9D',
        fontSize: 80,
        fontWeight: '900',
    },
    counterLabel: {
        color: '#666',
        fontSize: 14,
        fontWeight: '600',
        letterSpacing: 2,
    },
    description: {
        color: '#888',
        marginTop: 40,
        fontSize: 15,
        textAlign: 'center',
        paddingHorizontal: 40,
        lineHeight: 22,
    },
});