import { FlatList, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { useState, useEffect } from "react";
import { getSales, deleteSale } from "../services/salesService";
import { TouchableOpacity } from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { useResources } from "../context/ResourcesContext";
import { Alert } from 'react-native';
import SaleModal from '../components/sales/SaleModal';

export default function SalesScreen() {

    const [sales, setSales] = useState([]);
    const [loading, setLoading] = useState(true);
    const { token } = useAuth();
    const { getClient, getUser, loadingResources } = useResources();
    const [isModalVisible, setModalVisible] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const [modalMode, setModalMode] = useState('view');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const data = await getSales(token);
            const formattedData = data.map(item => ({
                ...item,
                createdAt: new Date(item.createdAt).toLocaleDateString(),
            }));
            setSales(formattedData);
        } catch (error) {
            console.error("Fetch error:", error);
            const errorMessage = typeof error === 'string' ? error : (error.message || JSON.stringify(error));
            Alert.alert("Error", errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = (id, mode) => {
        setSelectedId(id);
        setModalMode(mode);
        setModalVisible(true);
    };

    const handleDelete = async (id) => {
        try {
            Alert.alert(
                'Confirmar eliminación',
                '¿Estás seguro de que deseas cancelar esta venta?',
                [
                    {
                        text: 'Cancelar',
                        onPress: () => console.log('Cancelado'),
                        style: 'cancel',
                    },
                    {
                        text: 'Eliminar',
                        onPress: async () => {
                            try {
                                await deleteSale(token, id);
                                fetchData();
                            } catch (error) {
                                console.error("Delete error:", error);
                                const errorMessage = typeof error === 'string' ? error : (error.message || JSON.stringify(error));
                                Alert.alert("Error", errorMessage);
                            }
                        },
                    },
                ]
            );
        } catch (error) {
            console.error("Delete error:", error);
            const errorMessage = typeof error === 'string' ? error : (error.message || JSON.stringify(error));
            Alert.alert("Error", errorMessage);
        }
    };

    const renderItem = ({ item }) => (
        <View style={styles.row}>
            <View style={styles.infoCol}>
                <Text style={styles.nameText}>Cliente: {getClient(item.clientId).name}</Text>
                <Text style={styles.nameUserText}>Vendedor: {getUser(item.userId).name}</Text>
                <Text style={[styles.statusText, { color: item.canceled ? '#ef4444' : '#10b981' }]}>
                    {item.canceled ? 'Cancelada' : 'Activa'}
                </Text>
                <Text style={styles.statusText}>Fecha: {item.createdAt}</Text>
                <Text style={styles.totalText}>Total: ${item.total}</Text>
            </View>
            <View style={styles.actionsCol}>
                <View>
                    <TouchableOpacity onPress={() => handleAction(item.id, 'view')}>
                        <Ionicons name="eye-outline" size={22} color="#3b82f6" />
                    </TouchableOpacity>
                </View>
                <View>
                    {item.canceled ? null : (
                        <TouchableOpacity onPress={() => handleDelete(item.id)}>
                            <Ionicons name="trash-outline" size={22} color="#ef4444" />
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.tableHeader}>
                <Text style={styles.headerLabel}>Venta</Text>
                <Text style={styles.headerLabel}>Acciones</Text>
            </View>

            <FlatList
                data={sales}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={{ paddingBottom: 20 }}
            />

            <SaleModal
                visible={isModalVisible}
                onClose={() => setModalVisible(false)}
                saleId={selectedId}
                token={token}
                onUpdate={fetchData}
                mode={modalMode}
            />

            <TouchableOpacity style={styles.fab} onPress={() => handleAction(null, 'create')}>
                <Ionicons name="add" size={30} color="#fff" />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0f172a' },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    tableHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 15,
        backgroundColor: '#1e293b',
        borderBottomWidth: 1,
        borderBottomColor: '#334155'
    },
    headerLabel: { fontWeight: 'bold', color: '#f1f5f9' },
    row: {
        flexDirection: 'row',
        padding: 15,
        backgroundColor: '#1e293b',
        borderBottomWidth: 1,
        borderBottomColor: '#334155',
        alignItems: 'center'
    },
    nameText: { fontSize: 16, fontWeight: 'bold', color: '#f8fafc' },
    nameUserText: { fontSize: 14, color: '#e2e8f0' },
    statusText: { fontSize: 12, marginTop: 2, color: '#94a3b8' },
    totalText: { fontSize: 16, fontWeight: 'bold', marginTop: 2, color: '#60a5fa' },
    actionsCol: {
        flexDirection: 'row',
        width: 100,
        justifyContent: 'space-around'
    },
    infoCol: {
        flex: 1,
        justifyContent: 'center',
    },

    fab: {
        position: 'absolute',
        bottom: 20,
        right: 20,
        backgroundColor: '#3b82f6',
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5
    }
})