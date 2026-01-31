import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, BorderRadius, Spacing } from '../../../constants/theme';
import { LucideIcon } from 'lucide-react-native';

interface StatCardProps {
    icon: React.ElementType; // The icon component (e.g., Lucide Icon)
    title: string | number;         // The big number/text
    subtitle: string;      // The label below
    color?: string;        // Accent color for the icon
}

export default function StatCard({ icon: Icon, title, subtitle, color = Colors.gold }: StatCardProps) {
    return (
        <View style={styles.card}>
            <View style={styles.content}>
                <Icon size={24} color={color} style={styles.icon} />
                <View>
                    <Text style={[styles.title, { color: color }]}>{title}</Text>
                    <Text style={styles.subtitle}>{subtitle}</Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        flex: 1, // Allows grid layout
        backgroundColor: Colors.cardBackground,
        borderRadius: BorderRadius.md,
        padding: Spacing.md,
        marginBottom: Spacing.sm,
        borderColor: '#37464F', // Subtle border
        borderWidth: 2,
        borderBottomWidth: 4, // 3D effect
    },
    content: {
        gap: Spacing.sm,
        alignItems: 'flex-start',
    },
    icon: {
        marginBottom: 4,
    },
    title: {
        fontSize: 20,
        fontWeight: '800', // Extra bold
        marginBottom: 2,
    },
    subtitle: {
        color: Colors.textMuted,
        fontSize: 13,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
});
