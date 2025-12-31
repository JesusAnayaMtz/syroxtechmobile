import axios from "axios";

const API_URL = 'https://deafening-aleta-jesusanaya-fcc47ad5.koyeb.app';

export const getSales = async (token) => {
    try {
        const response = await axios.get(`${API_URL}/sales`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || 'Error al obtener ventas';
    }
}

export const deleteSale = async (token, id) => {
    try {
        const response = await axios.delete(`${API_URL}/sales/${id}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || 'Error al eliminar venta';
    }
}

export const getSaleById = async (token, id) => {
    try {
        const response = await axios.get(`${API_URL}/sales/${id}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || 'Error al obtener venta';
    }
}

export const createSale = async (token, sale) => {
    try {
        const response = await axios.post(`${API_URL}/sales`, sale, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || 'Error al crear venta';
    }
}