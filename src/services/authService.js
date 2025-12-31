import axios from 'axios';

const API_URL = 'https://deafening-aleta-jesusanaya-fcc47ad5.koyeb.app';

export const loginRequest = async (email, password) => {
    try {
        const response = await axios.post(`${API_URL}/auth/login`, { email, password });
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || 'Error en la conexión';
    }
};

export const registerRequest = async (name, email, password) => {
    try {
        const response = await axios.post(`${API_URL}/auth/register`, { name, email, password });
        return response.data;
    } catch (error) {
        throw error.response?.data?.message || 'Error en la conexión';
    }
};
