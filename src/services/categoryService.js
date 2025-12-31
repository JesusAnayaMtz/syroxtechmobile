import axios from 'axios';

const API_URL = 'https://deafening-aleta-jesusanaya-fcc47ad5.koyeb.app';

export const getCategories = async (token) => {
    try {
        const response = await axios.get(`${API_URL}/categories`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || 'Error al obtener categorías';
    }
};

export const getCategoryById = async (token, id) => {
    try {
        const response = await axios.get(`${API_URL}/categories/${id}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || "Error al obtener la categoria"
    }
}

export const updateCategory = async (token, id, data) => {
    try {
        const response = await axios.patch(`${API_URL}/categories/${id}`, data, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || "Error al actualizar la categoria"
    }
}

export const deleteCategory = async (token, id) => {
    try {
        const response = await axios.delete(`${API_URL}/categories/${id}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || "Error al eliminar la categoria"
    }
}

export const createCategory = async (token, data) => {
    try {
        const response = await axios.post(`${API_URL}/categories`, data, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || "Error al crear la categoria"
    }
}

export const activateCategory = async (token, id) => {
    try {
        const response = await axios.patch(`${API_URL}/categories/restore/${id}`, {}, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || "Error al restaurar la categoria"
    }
}