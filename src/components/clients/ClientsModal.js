import { Modal, StyleSheet, Text, TextInput, View, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { Ionicons } from '@expo/vector-icons';
import { getClientById, createClient, updateClient } from "../../services/clientService";

export default function ClientsModal({ visible, onClose, clientId, mode, onUpdate }) {

    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({ name: '', isActive: true, email: '', phone: '', address: '', zipCode: '' });
    const { token } = useAuth();

    useEffect(() => {
        if (visible) {
            if (mode === 'create') {
                setFormData({ name: '', email: '', phone: '', address: '', zipCode: '' });
                setLoading(false);
            } else if (clientId) {
                loadModalData();
            }
        }
    }, [visible, clientId, mode]);

    const loadModalData = async () => {
        setLoading(true);
        try {
            const data = await getClientById(token, clientId);
            console.log(data);
            setFormData({
                name: data.name, isActive: data.isActive, email: data.email, phone: data.phone, address: data.address, zipCode: data.zipCode,
                createdAt: new Date(data.createdAt).toLocaleDateString() + ' ' + new Date(data.createdAt).toLocaleTimeString(),
                updatedAt: new Date(data.updatedAt).toLocaleDateString() + ' ' + new Date(data.updatedAt).toLocaleTimeString()
            });
        } catch (error) {
            Alert.alert("Error", error);
        } finally {
            setLoading(false);
        }
    };

    const crearCliente = async () => {
        setLoading(true);
        try {
            const payload = {
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                address: formData.address,
                zipCode: formData.zipCode,
            };
            await createClient(token, payload);
            Alert.alert("Éxito", "Cliente creado exitosamente");
            if (onUpdate) onUpdate();
            onClose();
        } catch (error) {
            console.error("Create error:", error);
            Alert.alert("Error", typeof error === 'string' ? error : JSON.stringify(error));
        } finally {
            setLoading(false);
        }
    }

    const actualizarCliente = async () => {
        setLoading(true);

        try {
            const payload = {
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                address: formData.address,
                zipCode: formData.zipCode,
            };

            const data = await updateClient(token, clientId, payload);
            console.log(data);
            Alert.alert("Exito", "Cliente actualizado exitosamente");
            if (onUpdate) onUpdate(); // Refrescar la tabla padre
            onClose();
        } catch (error) {
            console.error("Update error:", error);
            // Asegurar que el error sea un string para evitar crashes en nativo
            Alert.alert("Error", typeof error === 'string' ? error : JSON.stringify(error));
        } finally {
            setLoading(false);
        }
    }


    return (
        <Modal visible={visible} animationType="slide" transparent={true}>
            <View style={styles.overlay}>
                <View style={styles.modalContainer}>
                    <View style={styles.header}>
                        <Text style={styles.title}>
                            {mode === 'view' ? 'Detalle' : (mode === 'create' ? 'Nueva' : 'Editar')} Cliente
                        </Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={24} color="#000" />
                        </TouchableOpacity>
                    </View>
                    {loading ? (
                        <ActivityIndicator size="large" color="#1362b6" style={{ margin: 20 }} />
                    ) : (
                        <View>
                            <Text style={styles.label}>Nombre</Text>
                            <TextInput style={[styles.input, mode === 'view' && styles.inputDisabled]} value={formData.name} onChangeText={text => setFormData({ ...formData, name: text })} editable={mode !== 'view'} />
                            <Text style={styles.label}>Email</Text>
                            <TextInput style={[styles.input, mode === 'view' && styles.inputDisabled]} value={formData.email} onChangeText={text => setFormData({ ...formData, email: text })} editable={mode !== 'view'} />
                            <Text style={styles.label}>Teléfono</Text>
                            <TextInput style={[styles.input, mode === 'view' && styles.inputDisabled]} value={formData.phone} onChangeText={text => setFormData({ ...formData, phone: text })} editable={mode !== 'view'} />
                            <Text style={styles.label}>Dirección</Text>
                            <TextInput style={[styles.input, mode === 'view' && styles.inputDisabled]} value={formData.address} onChangeText={text => setFormData({ ...formData, address: text })} editable={mode !== 'view'} />
                            <Text style={styles.label}>Código Postal</Text>
                            <TextInput style={[styles.input, mode === 'view' && styles.inputDisabled]} value={formData.zipCode} onChangeText={text => setFormData({ ...formData, zipCode: text })} editable={mode !== 'view'} />
                            {mode === 'view' && (
                                <>
                                    <Text style={styles.label}>Estado</Text>
                                    <View style={styles.statusRow}>
                                        <Ionicons
                                            name={formData.isActive ? "checkmark-circle" : "close-circle"}
                                            size={20}
                                            color={formData.isActive ? "green" : "red"}
                                        />
                                        <Text style={{ marginLeft: 8 }}>{formData.isActive ? 'Activo' : 'Inactivo'}</Text>

                                    </View>
                                </>
                            )}
                            {/* Modificamos a modo que si es crear solo muestre el campo de nombre */}
                            {mode === 'view' && (
                                <>
                                    <Text style={styles.label}>Fecha de Creación</Text>
                                    <Text style={styles.input}>{formData.createdAt}</Text>
                                    <Text style={styles.label}>Fecha de Actualización</Text>
                                    <Text style={styles.input}>{formData.updatedAt}</Text>
                                </>
                            )}
                            {mode === 'edit' && (
                                <TouchableOpacity style={styles.btnSave} onPress={actualizarCliente}>
                                    <Text style={styles.btnText}>Guardar Cambios</Text>
                                </TouchableOpacity>
                            )}
                            {mode === 'create' && (
                                <TouchableOpacity style={styles.btnSave} onPress={crearCliente}>
                                    <Text style={styles.btnText}>Crear Cliente</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    )}
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    modalContainer: { width: '85%', backgroundColor: '#fff', borderRadius: 20, padding: 20 },
    header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
    title: { fontSize: 20, fontWeight: 'bold' },
    label: { fontSize: 14, color: '#666', marginBottom: 5 },
    input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, marginBottom: 15, color: '#000' },
    statusRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    inputDisabled: { backgroundColor: '#f5f5f5', color: '#888' },
    btnSave: { backgroundColor: '#1362b6', padding: 15, borderRadius: 10, alignItems: 'center' },
    btnText: { color: '#fff', fontWeight: 'bold' },
});