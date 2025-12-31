import { createContext, useState, useContext } from 'react';
import { loginRequest } from '../services/authService';
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);

    const signIn = async (email, password) => {
        try {
            const data = await loginRequest(email, password);
            setToken(data.access_token);
            // 2. Decodificamos el token para extraer el usuario
            const decoded = jwtDecode(data.access_token);

            // 3. Guardamos los datos del usuario (name, email, etc.)
            setUser({
                id: decoded.sub,
                name: decoded.name,
                email: decoded.email
            });

            console.log("Usuario decodificado:", decoded);
            return { success: true };
        } catch (error) {
            return { success: false, error };
        }
    };

    const signOut = () => {
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, signIn, signOut }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);