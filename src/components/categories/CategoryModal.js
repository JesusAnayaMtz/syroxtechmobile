import { useState, useEffect } from 'react';
import { Modal, View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getCategoryById, updateCategory, createCategory } from '../../services/categoryService';
import { useAuth } from '../../context/AuthContext';

export default function CategoryModal({ visible, onClose, categoryId, mode, onUpdate }) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({ name: '', isActive: true });
    const { token } = useAuth();

    useEffect(() => {
        if (visible) {
            if (mode === 'create') {
                setFormData({ name: '' });
                setLoading(false);
            } else if (categoryId) {
                cargarDetalle();
            }
        }
    }, [visible, categoryId, mode]);

    const cargarDetalle = async () => {
        setLoading(true);
        try {
            const data = await getCategoryById(token, categoryId);
            console.log(data);
            setFormData({
                name: data.name, isActive: data.isActive,
                createdAt: new Date(data.createdAt).toLocaleDateString() + ' ' + new Date(data.createdAt).toLocaleTimeString(),
                updatedAt: new Date(data.updatedAt).toLocaleDateString() + ' ' + new Date(data.updatedAt).toLocaleTimeString()
            });
        } catch (error) {
            Alert.alert("Error", error);
        } finally {
            setLoading(false);
        }
    };


    const crearCategoria = async () => {
        setLoading(true);
        try {
            const payload = {
                name: formData.name,
            };
            await createCategory(token, payload);
            Alert.alert("Éxito", "Categoría creada exitosamente");
            if (onUpdate) onUpdate();
            onClose();
        } catch (error) {
            console.error("Create error:", error);
            Alert.alert("Error", typeof error === 'string' ? error : JSON.stringify(error));
        } finally {
            setLoading(false);
        }
    }

    const actualizarCategoria = async () => {
        setLoading(true);

        try {
            const payload = {
                name: formData.name,
            };

            const data = await updateCategory(token, categoryId, payload);
            console.log(data);
            Alert.alert("Exito", "Categoria actualizada exitosamente");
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
        <Modal visible={visible} transparent animationType="slide">
            <View style={styles.overlay}>
                <View style={styles.modalContainer}>
                    <View style={styles.header}>
                        <Text style={styles.title}>
                            {mode === 'view' ? 'Detalle' : (mode === 'create' ? 'Nueva' : 'Editar')} Categoría
                        </Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={24} color="#000" />
                        </TouchableOpacity>
                    </View>

                    {loading ? (
                        <ActivityIndicator size="large" color="#1362b6" style={{ margin: 20 }} />
                    ) : (
                        <View style={styles.form}>
                            <Text style={styles.label}>Nombre</Text>
                            <TextInput
                                style={[styles.input, mode === 'view' && styles.inputDisabled]}
                                value={formData.name}
                                onChangeText={(text) => setFormData({ ...formData, name: text })}
                                editable={mode !== 'view'}
                            />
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
                                <TouchableOpacity style={styles.btnSave} onPress={actualizarCategoria}>
                                    <Text style={styles.btnText}>Guardar Cambios</Text>
                                </TouchableOpacity>
                            )}
                            {mode === 'create' && (
                                <TouchableOpacity style={styles.btnSave} onPress={crearCategoria}>
                                    <Text style={styles.btnText}>Crear Categoría</Text>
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
    inputDisabled: { backgroundColor: '#f5f5f5', color: '#888' },
    statusRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    btnSave: { backgroundColor: '#1362b6', padding: 15, borderRadius: 10, alignItems: 'center' },
    btnText: { color: '#fff', fontWeight: 'bold' }
});