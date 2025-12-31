import { Alert, FlatList, StyleSheet, Text, View } from "react-native";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { getClients, deleteClient, activateClient } from "../services/clientService";
import { TouchableOpacity } from "react-native";
import { Ionicons } from '@expo/vector-icons';
import ClientsModal from "../components/clients/ClientsModal";


export default function ClientsScreen() {

    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalVisible, setModalVisible] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const [modalMode, setModalMode] = useState('view');
    const { token } = useAuth();


    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const data = await getClients(token);
            setClients(data);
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

    const handleDelete = (id) => {
        Alert.alert(
            "Eliminar Cliente",
            "¿Estás seguro de que deseas eliminar este cliente? Esta acción no se puede deshacer.",
            [
                { text: "Cancelar", style: "cancel" },
                {
                    text: "Eliminar",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await deleteClient(token, id);
                            Alert.alert("Éxito", "Cliente eliminado correctamente");
                            fetchData();
                        } catch (error) {
                            console.error("Delete error:", error);
                            const errorMessage = typeof error === 'string' ? error : (error.message || JSON.stringify(error));
                            Alert.alert("Error", errorMessage);
                        }
                    }
                }
            ]
        );
    }

    const handleActivate = (id) => {
        Alert.alert(
            "Activar Cliente",
            "¿Estás seguro de que deseas activar este cliente?",
            [
                { text: "Cancelar", style: "cancel" },
                {
                    text: "Activar",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await activateClient(token, id);
                            Alert.alert("Éxito", "Cliente activado correctamente");
                            fetchData();
                        } catch (error) {
                            console.error("Activate error:", error);
                            const errorMessage = typeof error === 'string' ? error : (error.message || JSON.stringify(error));
                            Alert.alert("Error", errorMessage);
                        }
                    }
                }
            ]
        );
    }



    const renderItem = ({ item }) => (
        <View style={styles.row}>
            <View style={styles.infoCol}>
                <Text style={styles.nameText}>{item.name}</Text>
                <Text style={styles.emailText}>{item.email}</Text>
                <Text style={[styles.statusText, { color: item.isActive ? '#10b981' : '#ef4444' }]}>
                    {item.isActive ? 'Activo' : 'Inactivo'}
                </Text>
            </View>

            <View style={styles.actionsCol}>
                <TouchableOpacity onPress={() => handleAction(item.id, 'view')}>
                    <Ionicons name="eye-outline" size={22} color="#3b82f6" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleAction(item.id, 'edit')}>
                    <Ionicons name="pencil-outline" size={22} color="#f59e0b" />
                </TouchableOpacity>
                <TouchableOpacity>
                    <Ionicons name={item.isActive ? "trash-outline" : "refresh-outline"} color={item.isActive ? "#ef4444" : "#10b981"} onPress={item.isActive ? () => handleDelete(item.id) : () => handleActivate(item.id)} size={22} />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.tableHeader}>
                <Text style={styles.headerLabel}>Clientes</Text>
                <Text style={styles.headerLabel}>Acciones</Text>
            </View>

            <FlatList
                data={clients}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={{ paddingBottom: 20 }}
            />

            <ClientsModal
                visible={isModalVisible}
                onClose={() => setModalVisible(false)}
                clientId={selectedId}
                mode={modalMode}
                token={token}
                onUpdate={fetchData}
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
    emailText: { fontSize: 14, color: '#e2e8f0' },
    statusText: { fontSize: 12, marginTop: 2 },
    actionsCol: {
        flexDirection: 'row',
        width: 100,
        justifyContent: 'space-between'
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