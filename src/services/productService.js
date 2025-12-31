import axios from 'axios';

const API_URL = 'https://deafening-aleta-jesusanaya-fcc47ad5.koyeb.app';

export const getProducts = async (token) => {
    try {
        const response = await axios.get(`${API_URL}/products`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || 'Error al obtener productos';
    }
}

export const getProductById = async (token, id) => {
    try {
        const response = await axios.get(`${API_URL}/products/${id}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || "Error al obtener el producto"
    }
}

export const createProduct = async (token, formData) => {
    try {
        const response = await axios.post(`${API_URL}/products`, formData, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'multipart/form-data', // Explicitly set it, though Axios often auto-detects, it's safer for React Native debugging
            }
        })
        return response.data;
    } catch (error) {
        console.error("Create error:", error);
        throw error.response?.data?.message || "Error al crear el producto"
    }
}

export const updateProduct = async (token, id, formData) => {
    try {
        const response = await axios.patch(`${API_URL}/products/${id}`, formData, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'multipart/form-data', // Explicitly set it, though Axios often auto-detects, it's safer for React Native debugging
            }
        })
        return response.data;
    } catch (error) {
        console.error("Update error:", error);
        throw error.response?.data?.message || "Error al actualizar el producto"
    }
}

export const deleteProduct = async (token, id) => {
    try {
        const response = await axios.delete(`${API_URL}/products/${id}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        return response.data;
    } catch (error) {
        console.error("Delete error:", error);
        throw error.response?.data?.message || "Error al eliminar el producto"
    }
}

export const activateProduct = async (token, id) => {
    try {
        const response = await axios.patch(`${API_URL}/products/restore/${id}`, {}, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        return response.data;
    } catch (error) {
        console.error("Activate error:", error);
        throw error.response?.data?.message || "Error al activar el producto"
    }
}