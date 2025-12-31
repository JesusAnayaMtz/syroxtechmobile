import * as ImagePicker from 'expo-image-picker';
import { useState, useEffect } from 'react';
import { Modal, View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, Alert, Image, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getProductById, updateProduct, createProduct } from '../../services/productService';
import { getCategories } from '../../services/categoryService';
import { useAuth } from '../../context/AuthContext';

import logo from '../../../assets/logo.png';

export default function ProductModal({ visible, onClose, productId, mode, onUpdate }) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({ name: '', isActive: true, description: '', price: 0, categoryId: '', imageUrl: null });
    const [selectedImage, setSelectedImage] = useState(null);
    const [categories, setCategories] = useState([]);
    const [showCategoryPicker, setShowCategoryPicker] = useState(false);
    const { token } = useAuth();


    useEffect(() => {
        if (visible) {
            loadModalData();
        }
    }, [visible, productId, mode]);

    const loadModalData = async () => {
        setLoading(true);
        try {
            // Cargamos primero las Categorías esot para usar l uudi o nombre
            const cats = await getCategories(token);
            setCategories(cats);


            // Resetear o Cargar Producto
            if (mode === 'create') {
                setFormData({ name: '', description: '', price: 0, categoryId: '', imageUrl: null });
                setSelectedImage(null);
            } else if (productId) {
                const product = await getProductById(token, productId);

                // Lógica de Mapeo: Nombre -> UUID
                let mappedId = product.categoryId; // Si el backend ya lo devuelve, genial

                // Si no es un UUID válido o está vacío, buscamos por nombre
                if (!mappedId || mappedId.length < 10) {
                    const match = cats.find(c => c.name === product.categoryName);
                    if (match) {
                        mappedId = match.id;
                    }
                }

                setFormData({
                    name: product.name,
                    isActive: product.isActive,
                    description: product.description,
                    price: product.price,
                    categoryId: mappedId || '', // Valor para el Picker (UUID)
                    categoryName: product.categoryName, // Valor para el View (Nombre)
                    imageUrl: product.imageUrl,
                    createdAt: new Date(product.createdAt).toLocaleDateString() + ' ' + new Date(product.createdAt).toLocaleTimeString(),
                    updatedAt: new Date(product.updatedAt).toLocaleDateString() + ' ' + new Date(product.updatedAt).toLocaleTimeString()
                });
                setSelectedImage(null);
            }
        } catch (error) {
            console.error(error);
            Alert.alert("Error", "Ocurrió un error al cargar los datos.");
        } finally {
            setLoading(false);
        }
    };

    const pickImage = async () => {
        if (mode === 'view') return;

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled) {
            setSelectedImage(result.assets[0]);
        }
    };

    const crearProducto = async () => {
        setLoading(true);
        try {
            const data = new FormData();
            data.append('name', formData.name);
            data.append('description', formData.description);
            data.append('price', String(formData.price));
            data.append('categoryId', formData.categoryId);

            if (selectedImage) {
                const localUri = selectedImage.uri;
                const filename = localUri.split('/').pop();
                const match = /\.([^/.]+)$/.exec(filename);
                const type = match ? `image/${match[1]}` : `image`;

                data.append('file', {
                    uri: localUri,
                    name: filename,
                    type: type,
                });
            }

            const response = await createProduct(token, data);
            console.log(response);
            Alert.alert("Éxito", "Producto creado exitosamente");
            if (onUpdate) onUpdate();
            onClose();
        } catch (error) {
            Alert.alert("Error", typeof error === 'string' ? error : JSON.stringify(error));
        } finally {
            setLoading(false);
        }
    }

    const actualizarProducto = async () => {
        setLoading(true);
        try {
            const data = new FormData();
            data.append('name', formData.name);
            data.append('description', formData.description);
            data.append('price', String(formData.price));
            data.append('categoryId', formData.categoryId);

            // Si hay una nueva imagen seleccionada, enviarla
            if (selectedImage) {
                const localUri = selectedImage.uri;
                const filename = localUri.split('/').pop();
                const match = /\.(\w+)$/.exec(filename);
                const type = match ? `image/${match[1]}` : `image`;

                data.append('file', {
                    uri: localUri,
                    name: filename,
                    type: type,
                });
            }

            const response = await updateProduct(token, productId, data);
            console.log(response);
            Alert.alert("Éxito", "Producto actualizado exitosamente");
            if (onUpdate) onUpdate();
            onClose();
        } catch (error) {
            Alert.alert("Error", typeof error === 'string' ? error : JSON.stringify(error));
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal visible={visible} animationType='slide' transparent={true}>
            <View style={styles.overlay}>
                <View style={styles.modalContainer}>
                    <View style={styles.header}>
                        <Text style={styles.title}>
                            {mode === 'view' ? 'Detalle' : (mode === 'create' ? 'Nueva' : 'Editar')} Producto
                        </Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={24} color="#000" />
                        </TouchableOpacity>
                    </View>

                    {loading ? (
                        <ActivityIndicator size="large" color="#1362b6" style={{ margin: 20 }} />
                    ) : (
                        <View style={styles.form}>
                            <TouchableOpacity onPress={pickImage} disabled={mode === 'view'}>
                                <Image
                                    source={
                                        selectedImage
                                            ? { uri: selectedImage.uri }
                                            : (formData.imageUrl ? { uri: formData.imageUrl } : logo)
                                    }
                                    style={styles.image}
                                />
                                {mode !== 'view' && (
                                    <View style={styles.editIconBadge}>
                                        <Ionicons name="camera" size={16} color="#fff" />
                                    </View>
                                )}
                            </TouchableOpacity>

                            <Text style={styles.label}>Nombre</Text>
                            <TextInput
                                style={[styles.input, mode === 'view' && styles.inputDisabled]}
                                value={formData.name}
                                onChangeText={(text) => setFormData({ ...formData, name: text })}
                                editable={mode !== 'view'}
                            />
                            <Text style={styles.label}>Descripción</Text>
                            <TextInput
                                style={[styles.input, mode === 'view' && styles.inputDisabled]}
                                value={formData.description}
                                onChangeText={(text) => setFormData({ ...formData, description: text })}
                                editable={mode !== 'view'}
                            />
                            <Text style={styles.label}>Precio</Text>
                            <TextInput
                                style={[styles.input, mode === 'view' && styles.inputDisabled]}
                                value={formData.price.toString()}
                                onChangeText={(text) => setFormData({ ...formData, price: Number(text) })}
                                editable={mode !== 'view'}
                            />
                            <Text style={styles.label}>Categoría</Text>
                            {/* Selector Personalizado - Reemplaza al Picker nativo */}
                            <TouchableOpacity
                                style={[styles.input, styles.selector, mode === 'view' && styles.inputDisabled]}
                                onPress={() => mode !== 'view' && setShowCategoryPicker(true)}
                                disabled={mode === 'view'}
                            >
                                <Text style={{ color: formData.categoryId ? '#000' : '#888' }}>
                                    {/* Mostrar Nombre si existe, o buscar por ID, o placeholder */}
                                    {formData.categoryName || categories.find(c => c.id === formData.categoryId)?.name || "Seleccione una categoría"}
                                </Text>
                                {mode !== 'view' && <Ionicons name="chevron-down" size={20} color="#666" />}
                            </TouchableOpacity>

                            {/* Modal de Selección de Categoría */}
                            <Modal
                                visible={showCategoryPicker}
                                transparent={true}
                                animationType="fade"
                                onRequestClose={() => setShowCategoryPicker(false)}
                            >
                                <TouchableOpacity
                                    style={styles.modalOverlay}
                                    activeOpacity={1}
                                    onPress={() => setShowCategoryPicker(false)}
                                >
                                    <View style={styles.pickerModalContent}>
                                        <View style={styles.pickerHeader}>
                                            <Text style={styles.pickerTitle}>Seleccionar Categoría</Text>
                                            <TouchableOpacity onPress={() => setShowCategoryPicker(false)}>
                                                <Ionicons name="close" size={24} color="#000" />
                                            </TouchableOpacity>
                                        </View>
                                        <ScrollView>
                                            {categories.map((item) => (
                                                <TouchableOpacity
                                                    key={item.id}
                                                    style={styles.pickerItem}
                                                    onPress={() => {
                                                        setFormData({ ...formData, categoryId: item.id, categoryName: item.name });
                                                        setShowCategoryPicker(false);
                                                    }}
                                                >
                                                    <Text style={[styles.pickerItemText, formData.categoryId === item.id && styles.selectedItemText]}>
                                                        {item.name}
                                                    </Text>
                                                    {formData.categoryId === item.id && (
                                                        <Ionicons name="checkmark" size={20} color="#1362b6" />
                                                    )}
                                                </TouchableOpacity>
                                            ))}
                                        </ScrollView>
                                    </View>
                                </TouchableOpacity>
                            </Modal>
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
                            {mode === 'view' && (
                                <>
                                    <Text style={styles.label}>Fecha de Creación</Text>
                                    <Text style={styles.input}>{formData.createdAt}</Text>
                                    <Text style={styles.label}>Fecha de Actualización</Text>
                                    <Text style={styles.input}>{formData.updatedAt}</Text>
                                </>
                            )}


                            {mode === 'edit' && (
                                <TouchableOpacity style={styles.btnSave} onPress={actualizarProducto}>
                                    <Text style={styles.btnText}>Guardar Cambios</Text>
                                </TouchableOpacity>
                            )}
                            {mode === 'create' && (
                                <TouchableOpacity style={styles.btnSave} onPress={crearProducto}>
                                    <Text style={styles.btnText}>Crear Producto</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    )}
                </View>
            </View>
        </Modal>
    )
}

const styles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    modalContainer: { width: '85%', backgroundColor: '#fff', borderRadius: 20, padding: 20 },
    header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
    image: { width: 100, height: 100, borderRadius: 5, marginBottom: 16, alignSelf: 'center' },
    title: { fontSize: 20, fontWeight: 'bold' },
    label: { fontSize: 14, color: '#666', marginBottom: 5 },
    input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, marginBottom: 15, color: '#000' },
    inputDisabled: { backgroundColor: '#f5f5f5', color: '#888' },
    statusRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    btnSave: { backgroundColor: '#1362b6', padding: 15, borderRadius: 10, alignItems: 'center' },
    btnText: { color: '#fff', fontWeight: 'bold' },
    editIconBadge: {
        position: 'absolute',
        bottom: 16,
        right: '35%',
        backgroundColor: '#1362b6',
        borderRadius: 12,
        padding: 4,
        borderWidth: 2,
        borderColor: '#fff'
    },
    pickerContainer: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        marginBottom: 15,
        overflow: 'hidden',
    },
    selector: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: 20,
    },
    pickerModalContent: {
        backgroundColor: '#fff',
        borderRadius: 15,
        padding: 20,
        maxHeight: '60%',
    },
    pickerHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    pickerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    pickerItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    pickerItemText: {
        fontSize: 16,
        color: '#333',
    },
    selectedItemText: {
        color: '#1362b6',
        fontWeight: 'bold',
    }
});