import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext"
import { getClients } from "../services/clientService";
import { getUsers } from "../services/userService";
import { getProducts } from "../services/productService";
import { getSales } from "../services/salesService";


const ResourcesContext = createContext();

export const ResourcesProvider = ({ children }) => {
    const { token } = useAuth();

    const [clients, setClients] = useState([]);
    const [users, setUsers] = useState([]);
    const [products, setProducts] = useState([]);
    const [sales, setSales] = useState([])
    const [loadingResources, setLoadingResources] = useState(false);

    const loadResources = async () => {
        if (!token) return;
        setLoadingResources(true);
        try {
            const [clientsData, usersData, productsData, salesData] = await Promise.all([
                getClients(token),
                getUsers(token),
                getProducts(token),
                getSales(token)
            ]);
            setClients(clientsData);
            setUsers(usersData);
            setProducts(productsData);
            setSales(salesData)
        } catch (error) {
            console.error("Error loading resources:", error);
        } finally {
            setLoadingResources(false);
        }
    }

    //cargamos desde que se inicia sesion
    useEffect(() => {
        if (token) loadResources();
    }, [token]);

    const getAllClients = () => {
        return clients;
    };

    const getAllUsers = () => {
        return users;
    };

    const getAllProducts = () => {
        return products;
    };

    const getClient = (id) => {
        const client = clients.find(c => c.id === id);
        return client ? client : { name: 'Desconocido' };
    };

    const getUser = (id) => {
        const user = users.find(u => u.id === id);
        return user ? user : { name: 'Desconocido' };
    };

    const getProduct = (id) => {
        const product = products.find(p => p.id === id);
        return product ? product : { name: 'Desconocido' };
    };

    const getAllSales = () => {
        return sales;
    }

    return (
        <ResourcesContext.Provider value={{
            getAllClients,
            getAllUsers,
            getAllProducts,
            getAllSales,
            clients,
            users,
            loadingResources,
            loadResources,
            getClient,
            getUser,
            getProduct
        }}>
            {children}
        </ResourcesContext.Provider>
    )
}

export const useResources = () => useContext(ResourcesContext);