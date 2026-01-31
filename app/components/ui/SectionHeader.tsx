import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { Colors, Spacing } from '../../../constants/theme';

interface SectionHeaderProps {
    title: string;
}

export default function SectionHeader({ title }: SectionHeaderProps) {
    return <Text style={styles.text}>{title}</Text>;
}

const styles = StyleSheet.create({
    text: {
        color: Colors.textMain,
        fontSize: 18,
        fontWeight: 'bold',
        marginTop: Spacing.lg,
        marginBottom: Spacing.md,
    },
});
