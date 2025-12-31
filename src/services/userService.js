import axios from "axios";

const API_URL = 'https://deafening-aleta-jesusanaya-fcc47ad5.koyeb.app';

export const getUsers = async (token) => {
    try {
        const response = await axios.get(`${API_URL}/users`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || 'Error al obtener usuarios';
    }
}

export const getUserById = async (token, id) => {
    try {
        const response = await axios.get(`${API_URL}/users/${id}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || 'Error al obtener usuario';
    }
}

export const updateUser = async (token, id, user) => {
    try {
        const response = await axios.patch(`${API_URL}/users/${id}`, user, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || 'Error al actualizar usuario';
    }
}

export const deleteUser = async (token, id) => {
    try {
        const response = await axios.delete(`${API_URL}/users/${id}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || 'Error al eliminar usuario';
    }
}

export const activateUser = async (token, id) => {
    try {
        const response = await axios.patch(`${API_URL}/users/restore/${id}`, {}, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || 'Error al activar usuario';
    }
}
