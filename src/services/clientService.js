import axios from 'axios';

const API_URL = 'https://deafening-aleta-jesusanaya-fcc47ad5.koyeb.app';

export const getClients = async (token) => {
    try {
        const response = await axios.get(`${API_URL}/clients`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || 'Error al obtener clientes';
    }
};

export const getClientById = async (token, clientId) => {
    try {
        const response = await axios.get(`${API_URL}/clients/${clientId}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || 'Error al obtener cliente';
    }
}

export const createClient = async (token, clientData) => {
    try {
        const response = await axios.post(`${API_URL}/clients`, clientData, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || 'Error al crear cliente';
    }
}

export const updateClient = async (token, clientId, clientData) => {
    try {
        const response = await axios.patch(`${API_URL}/clients/${clientId}`, clientData, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || 'Error al actualizar cliente';
    }
}

export const deleteClient = async (token, id) => {
    try {
        const response = await axios.delete(`${API_URL}/clients/${id}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        return response.data;
    } catch (error) {
        console.error("Delete error:", error);
        throw error.response?.data?.message || "Error al eliminar el cliente"
    }
}

export const activateClient = async (token, id) => {
    try {
        const response = await axios.patch(`${API_URL}/clients/restore/${id}`, {}, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        return response.data;
    } catch (error) {
        console.error("Activate error:", error);
        throw error.response?.data?.message || "Error al restaurar el cliente"
    }
}

