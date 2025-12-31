import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';

export default function DashboardScreen() {

    const { user, signOut } = useAuth();
    // Datos temporales
    const cards = [
        { id: 1, title: 'Ventas', icon: 'cart', color: '#3b82f6' },
        { id: 2, title: 'Productos', icon: 'cube', color: '#10b981' },
        { id: 3, title: 'Clientes', icon: 'people', color: '#f59e0b' },
        { id: 4, title: 'Usuarios', icon: 'person', color: '#ef4444' },
    ];

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.welcome}>Hola, {user?.name}</Text>
                <Text style={styles.headerTitle}>Dashboard</Text>

                <View style={styles.grid}>
                    {cards.map((item) => (
                        <TouchableOpacity key={item.id} style={styles.card}>
                            <Ionicons name={item.icon} size={40} color={item.color} />
                            <Text style={styles.cardText}>{item.title}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f172a',
    },
    content: {
        padding: 20,
    },
    welcome: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#e2e8f0',
        marginBottom: 5,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#f8fafc',
        marginBottom: 20,
        marginTop: 10,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    card: {
        backgroundColor: '#1e293b',
        width: '47%',
        aspectRatio: 1,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 6,
    },
    cardText: {
        marginTop: 10,
        fontSize: 16,
        fontWeight: '600',
        color: '#f1f5f9',
    },
});