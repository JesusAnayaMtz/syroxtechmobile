import { ActivityIndicator, Modal, StyleSheet, Text, TextInput, View, TouchableOpacity, ScrollView, Alert } from "react-native";
import { useState, useEffect } from "react";
import { useAuth } from '../../context/AuthContext';
import { getSaleById, createSale } from '../../services/salesService';
import { Ionicons } from '@expo/vector-icons';
import { useResources } from '../../context/ResourcesContext';


export default function SaleModal({ visible, onClose, mode, saleId, onUpdate }) {

    const [loading, setLoading] = useState(false);
    const { token } = useAuth();
    const { getProduct, getClient, getUser, getAllClients, getAllUsers, getAllProducts, loadingResources } = useResources();
    const [formData, setFormData] = useState({ clientId: '', userId: '', total: '', products: [], canceled: '', createdAt: '' });

    const [clients, setClients] = useState([]);

    const [showClientPicker, setShowClientPicker] = useState(false);

    const [showProductAdder, setShowProductAdder] = useState(false);
    const [productsList, setProductsList] = useState([]);
    const [tempProduct, setTempProduct] = useState({ productId: '', quantity: '1' });


    useEffect(() => {
        if (visible) {
            loadModalData();
        }
    }, [visible, saleId, mode]);

    // Calcular total automáticamente en modo 'create'
    useEffect(() => {
        if (mode === 'create') {
            const calculatedTotal = formData.products.reduce((sum, item) => {
                return sum + (Number(item.quantity) * Number(item.unitPrice || 0));
            }, 0);
            setFormData(prev => ({ ...prev, total: calculatedTotal }));
        }
    }, [formData.products, mode]);

    const loadModalData = async () => {
        setLoading(true);
        try {
            const clientsData = await getAllClients();
            setClients(clientsData);

            const productsData = await getAllProducts();
            setProductsList(productsData);

            if (mode === 'create') {
                setFormData({
                    clientId: '',
                    products: [], // Array of { productId, quantity, unitPrice (optional for display) }
                    total: 0
                });
            } else if (saleId) {
                const sale = await getSaleById(token, saleId);
                setFormData({
                    clientId: sale.clientId,
                    userId: sale.userId,
                    total: sale.total,
                    products: sale.items,
                    canceled: sale.canceled,
                    createdAt: new Date(sale.createdAt).toLocaleDateString() + ' ' + new Date(sale.createdAt).toLocaleTimeString(),
                });
            }
        } catch (error) {
            console.error(error);
            Alert.alert("Error", "Ocurrió un error al cargar los datos.");
        } finally {
            setLoading(false);
        }
    };

    const handleAddProduct = () => {
        if (!tempProduct.productId) {
            Alert.alert("Error", "Selecciona un producto");
            return;
        }
        if (!tempProduct.quantity || isNaN(tempProduct.quantity) || Number(tempProduct.quantity) <= 0) {
            Alert.alert("Error", "Ingresa una cantidad válida");
            return;
        }

        const productDetails = getProduct(tempProduct.productId);
        const newItem = {
            productId: tempProduct.productId,
            quantity: Number(tempProduct.quantity),
            unitPrice: productDetails.price // For display purposes mostly, backend might recalculate
        };

        setFormData(prev => ({
            ...prev,
            products: [...prev.products, newItem]
        }));

        // Reset sub-form
        setTempProduct({ productId: '', quantity: '1' });
        setShowProductAdder(false);
    };

    const handleRemoveProduct = (index) => {
        const updatedProducts = [...formData.products];
        updatedProducts.splice(index, 1);
        setFormData(prev => ({ ...prev, products: updatedProducts }));
    };

    const handleIncrementProduct = (index) => {
        const updatedProducts = [...formData.products];
        updatedProducts[index].quantity += 1;
        setFormData(prev => ({ ...prev, products: updatedProducts }));
    };

    const handleDecrementProduct = (index) => {
        const updatedProducts = [...formData.products];
        if (updatedProducts[index].quantity > 1) {
            updatedProducts[index].quantity -= 1;
            setFormData(prev => ({ ...prev, products: updatedProducts }));
        }
    };

    const handleCreateSale = async () => {
        if (!formData.clientId) {
            Alert.alert("Error", "Selecciona un cliente");
            return;
        }
        if (formData.products.length === 0) {
            Alert.alert("Error", "Agrega al menos un producto");
            return;
        }

        setLoading(true);
        try {
            const saleData = {
                clientId: formData.clientId,
                items: formData.products.map(p => ({
                    productId: p.productId,
                    quantity: p.quantity
                }))
            };

            await createSale(token, saleData);
            Alert.alert("Éxito", "Venta creada correctamente");
            if (onUpdate) onUpdate();
            onClose();
        } catch (error) {
            Alert.alert("Error", typeof error === 'string' ? error : "Error al crear la venta");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal visible={visible} animationType="slide" transparent={true}>
            <View style={styles.overlay}>
                <View style={styles.modalContainer}>
                    <View style={styles.header}>
                        <Text style={styles.title}>
                            {mode === 'view' ? 'Detalle' : 'Nueva'} Venta
                        </Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={24} color="#000" />
                        </TouchableOpacity>
                    </View>
                    {loading ? (
                        <ActivityIndicator size="large" color="#1362b6" style={{ margin: 20 }} />
                    ) : (
                        <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
                            <Text style={styles.label}>Cliente</Text>
                            {/* Client Selector */}
                            <TouchableOpacity
                                style={[styles.input, styles.selector, mode === 'view' && styles.inputDisabled]}
                                onPress={() => mode === 'create' && setShowClientPicker(true)}
                                disabled={mode === 'view'}
                            >
                                <Text style={{ color: formData.clientId ? '#000' : '#888' }}>
                                    {formData.clientId ? getClient(formData.clientId).name : "Seleccionar Cliente"}
                                </Text>
                                {mode === 'create' && <Ionicons name="chevron-down" size={20} color="#666" />}
                            </TouchableOpacity>

                            {mode === 'view' && (
                                <>
                                    <Text style={styles.label}>Vendedor</Text>
                                    <TextInput style={styles.input} value={getUser(formData.userId).name} editable={false} />

                                    <Text style={styles.label}>Total</Text>
                                    <TextInput style={styles.input} value={`$${formData.total}`} editable={false} />
                                </>
                            )}

                            <View style={styles.sectionHeader}>
                                <Text style={styles.label}>Productos</Text>
                                {mode === 'create' && (
                                    <TouchableOpacity onPress={() => setShowProductAdder(true)} style={styles.addBtnSmall}>
                                        <Ionicons name="add" size={16} color="#fff" />
                                        <Text style={styles.addBtnText}>Agregar</Text>
                                    </TouchableOpacity>
                                )}
                            </View>

                            <View style={styles.productsContainer}>
                                {formData.products && formData.products.length > 0 ? (
                                    formData.products.map((item, index) => {
                                        const prod = getProduct(item.productId);
                                        const productName = prod.name || 'Producto desconocido';
                                        // Use item.unitPrice if available (view mode), else prompt price (create mode)
                                        const price = item.unitPrice || prod.price;

                                        return (
                                            <View key={index} style={styles.productRow}>
                                                <View style={{ flex: 1 }}>
                                                    <Text style={styles.productName}>{productName}</Text>
                                                    {mode === 'view' ? (
                                                        <Text style={styles.productDetails}>
                                                            Cant: {item.quantity} {price ? `- $${price}` : ''}
                                                        </Text>
                                                    ) : (
                                                        <Text style={styles.productDetails}>
                                                            {price ? `$${price}` : ''}
                                                        </Text>
                                                    )}
                                                </View>

                                                {mode === 'create' && (
                                                    <View style={styles.qtyContainer}>
                                                        <TouchableOpacity onPress={() => handleDecrementProduct(index)} style={styles.qtyBtn}>
                                                            <Ionicons name="remove" size={16} color="#fff" />
                                                        </TouchableOpacity>
                                                        <Text style={styles.qtyValue}>{item.quantity}</Text>
                                                        <TouchableOpacity onPress={() => handleIncrementProduct(index)} style={styles.qtyBtn}>
                                                            <Ionicons name="add" size={16} color="#fff" />
                                                        </TouchableOpacity>
                                                    </View>
                                                )}

                                                {mode === 'create' && (
                                                    <TouchableOpacity onPress={() => handleRemoveProduct(index)} style={{ marginLeft: 10 }}>
                                                        <Ionicons name="trash-outline" size={20} color="#ef4444" />
                                                    </TouchableOpacity>
                                                )}
                                            </View>
                                        );
                                    })
                                ) : (
                                    <Text style={styles.noProductsText}>No hay productos agregados</Text>
                                )}
                            </View>

                            {mode === 'create' && (
                                <View style={styles.totalContainer}>
                                    <Text style={styles.totalLabel}>Total a Pagar:</Text>
                                    <Text style={styles.totalValue}>${formData.total ? formData.total.toFixed(2) : '0.00'}</Text>
                                </View>
                            )}

                            {mode === 'view' && (
                                <>
                                    <Text style={styles.label}>Estado</Text>
                                    <View style={styles.statusRow}>
                                        <Ionicons
                                            name={!formData.canceled ? "checkmark-circle" : "close-circle"}
                                            size={20}
                                            color={!formData.canceled ? "green" : "red"}
                                        />
                                        <Text style={{ marginLeft: 8 }}>{!formData.canceled ? 'Activa' : 'Cancelada'}</Text>
                                    </View>
                                    <Text style={styles.label}>Fecha de Creación</Text>
                                    <TextInput style={styles.input} value={formData.createdAt} editable={false} />
                                </>
                            )}

                            {mode === 'create' && (
                                <TouchableOpacity style={styles.btnSave} onPress={handleCreateSale}>
                                    <Text style={styles.btnText}>Crear Venta</Text>
                                </TouchableOpacity>
                            )}
                        </ScrollView>
                    )}
                </View>
            </View>

            {/* Client Picker Modal */}
            <Modal visible={showClientPicker} transparent={true} animationType="fade" onRequestClose={() => setShowClientPicker(false)}>
                <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowClientPicker(false)}>
                    <View style={styles.pickerModalContent}>
                        <View style={styles.pickerHeader}>
                            <Text style={styles.pickerTitle}>Seleccionar Cliente</Text>
                            <TouchableOpacity onPress={() => setShowClientPicker(false)}>
                                <Ionicons name="close" size={24} color="#000" />
                            </TouchableOpacity>
                        </View>
                        <ScrollView>
                            {clients.map((client) => (
                                <TouchableOpacity
                                    key={client.id}
                                    style={styles.pickerItem}
                                    onPress={() => {
                                        setFormData(prev => ({ ...prev, clientId: client.id }));
                                        setShowClientPicker(false);
                                    }}
                                >
                                    <Text style={[styles.pickerItemText, formData.clientId === client.id && styles.selectedItemText]}>
                                        {client.name}
                                    </Text>
                                    {formData.clientId === client.id && <Ionicons name="checkmark" size={20} color="#1362b6" />}
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </TouchableOpacity>
            </Modal>

            {/* Product Adder Modal */}
            <Modal visible={showProductAdder} transparent={true} animationType="fade" onRequestClose={() => setShowProductAdder(false)}>
                <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowProductAdder(false)}>
                    <View style={styles.pickerModalContent}>
                        <View style={styles.pickerHeader}>
                            <Text style={styles.pickerTitle}>Agregar Producto</Text>
                            <TouchableOpacity onPress={() => setShowProductAdder(false)}>
                                <Ionicons name="close" size={24} color="#000" />
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.label}>Producto</Text>
                        <ScrollView style={{ maxHeight: 200, marginBottom: 15, borderWidth: 1, borderColor: '#eee', borderRadius: 5 }}>
                            {productsList.map((prod) => (
                                <TouchableOpacity
                                    key={prod.id}
                                    style={[styles.pickerItem, { paddingHorizontal: 10 }]}
                                    onPress={() => setTempProduct(prev => ({ ...prev, productId: prod.id }))}
                                >
                                    <Text style={[styles.pickerItemText, tempProduct.productId === prod.id && styles.selectedItemText]}>
                                        {prod.name} - ${prod.price}
                                    </Text>
                                    {tempProduct.productId === prod.id && <Ionicons name="checkmark" size={20} color="#1362b6" />}
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        <Text style={styles.label}>Cantidad</Text>
                        <TextInput
                            style={styles.input}
                            value={tempProduct.quantity}
                            onChangeText={t => setTempProduct(prev => ({ ...prev, quantity: t }))}
                            keyboardType="numeric"
                        />

                        <TouchableOpacity style={styles.btnSave} onPress={handleAddProduct}>
                            <Text style={styles.btnText}>Confirmar</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>

        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    modalContainer: { width: '85%', backgroundColor: '#fff', borderRadius: 20, padding: 20 },
    header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
    title: { fontSize: 20, fontWeight: 'bold' },
    label: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    label: { fontSize: 14, color: '#666', marginBottom: 5 },
    input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, marginBottom: 15, color: '#000' },
    inputDisabled: { backgroundColor: '#f5f5f5', color: '#888' },
    statusRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
    btnSave: {
        backgroundColor: '#1362b6',
        padding: 12,
        borderRadius: 5,
        alignItems: 'center',
        marginTop: 10
    },
    btnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    productsContainer: {
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 5,
        padding: 10,
        maxHeight: 150,
    },
    productRow: {
        marginBottom: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        paddingBottom: 4,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    productName: {
        fontWeight: 'bold',
        fontSize: 14,
    },
    productDetails: {
        fontSize: 12,
        color: '#666',
    },
    noProductsText: {
        fontStyle: 'italic',
        color: '#999',
        textAlign: 'center',
    },
    // New Styles for Pickers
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
        maxHeight: '70%',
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
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 5,
        marginTop: 10
    },
    addBtnSmall: {
        backgroundColor: '#1362b6',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 5,
    },
    addBtnText: {
        color: '#fff',
        fontSize: 12,
        marginLeft: 4,
        fontWeight: 'bold'
    },
    qtyContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f1f5f9',
        borderRadius: 5,
        padding: 2
    },
    qtyBtn: {
        backgroundColor: '#94a3b8',
        borderRadius: 4,
        width: 24,
        height: 24,
        justifyContent: 'center',
        alignItems: 'center'
    },
    qtyValue: {
        paddingHorizontal: 10,
        fontWeight: 'bold',
        minWidth: 30,
        textAlign: 'center'
    },
    totalContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingVertical: 10,
        borderTopWidth: 1,
        borderTopColor: '#eee',
        marginBottom: 10
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        marginRight: 10
    },
    totalValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1362b6'
    }
});
