import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useResources } from "../context/ResourcesContext";

export default function DashboardScreen() {

    const { getAllSales, getAllProducts } = useResources();

    const { user, signOut } = useAuth();

    const ventasCancelada = getAllSales().filter(s => s.canceled === true);
    const montoTotalVentasCanceladas = ventasCancelada.reduce((total, sale) => total + sale.total, 0);

    const montoTotalVentas = getAllSales().reduce((total, sale) => total + sale.total, 0);

    const prodductosActivos = getAllProducts().filter(p => p.isActive === true);

    const cards = [
        { id: 1, title: 'Ventas Totales', icon: 'attach-money', color: '#22af1bff', value: `$${montoTotalVentas}` },
        { id: 2, title: 'Ventas Canceladas', icon: 'cancel', color: '#ba0f0fff', value: ventasCancelada.length },
        { id: 3, title: 'Totales Canceladas', icon: 'money-off', color: '#ba0f0fff', value: `$${montoTotalVentasCanceladas}` },
        { id: 4, title: 'Productos Activos', icon: 'archive', color: '#10b981', value: prodductosActivos.length },
    ];


    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.welcome}>Hola, {user?.name}</Text>
                <Text style={styles.headerTitle}>Dashboard</Text>

                <View style={styles.grid}>
                    {cards.map((item) => (
                        <TouchableOpacity key={item.id} style={styles.card}>
                            <MaterialIcons name={item.icon} size={40} color={item.color} />
                            <Text style={styles.cardText}>{item.title}</Text>
                            <Text style={styles.cardValue}>{item.value}</Text>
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
    cardValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#f1f5f9',
    },
});