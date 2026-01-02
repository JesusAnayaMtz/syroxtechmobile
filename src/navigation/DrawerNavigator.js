import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { Fontisto, Ionicons, MaterialIcons } from '@expo/vector-icons';
import DashboardScreen from '../screens/DashboardScreen';
import { useAuth } from '../context/AuthContext';
import { View, Text, TouchableOpacity } from 'react-native';
import CategoriesScreen from '../screens/CategoriesScreen';
import ProductsScreen from '../screens/ProductsScreen';
import ClientsScreen from '../screens/ClientsScreen';
import UsersScreen from '../screens/UsersScreen';
import SalesScreen from '../screens/SalesScreen';

const Drawer = createDrawerNavigator();

export default function DrawerNavigator() {
    const { signOut } = useAuth();

    return (
        <Drawer.Navigator
            screenOptions={{
                headerStyle: { backgroundColor: '#000' },
                headerTintColor: '#fff',
                drawerStyle: { backgroundColor: '#fff', width: 250 },
                drawerActiveTintColor: '#1362b6',
            }}
        >
            <Drawer.Screen
                name="Dashboard"
                component={DashboardScreen}
                options={{
                    drawerIcon: ({ color }) => <Ionicons name="grid-outline" size={22} color={color} />,
                    title: 'Inicio',
                    drawerLabelStyle: { color: '#191b19ff' }
                }}
            />
            <Drawer.Screen
                name="Categorias"
                component={CategoriesScreen}
                options={{
                    drawerIcon: ({ color }) => <Ionicons name="list-outline" size={22} color={color} />,
                    title: 'Categorías',
                    drawerLabelStyle: { color: '#191b19ff' }
                }}
            />
            <Drawer.Screen
                name="Productos"
                component={ProductsScreen}
                options={{
                    drawerIcon: ({ color }) => <MaterialIcons name="inventory" size={22} color={color} />,
                    title: 'Productos',
                    drawerLabelStyle: { color: '#191b19ff' }
                }}
            />
            <Drawer.Screen
                name="Clientes"
                component={ClientsScreen}
                options={{
                    drawerIcon: ({ color }) => <Fontisto name="persons" size={22} color={color} />,
                    title: 'Clientes',
                    drawerLabelStyle: { color: '#191b19ff' }
                }}
            />
            <Drawer.Screen
                name="Usuarios"
                component={UsersScreen}
                options={{
                    drawerIcon: ({ color }) => <Fontisto name="person" size={22} color={color} />,
                    title: 'Usuarios',
                    drawerLabelStyle: { color: '#191b19ff' }
                }}
            />
            <Drawer.Screen
                name="Ventas"
                component={SalesScreen}
                options={{
                    drawerIcon: ({ color }) => <MaterialIcons name="point-of-sale" size={22} color={color} />,
                    title: 'Ventas',
                    drawerLabelStyle: { color: '#191b19ff' }
                }}
            />

            <Drawer.Screen
                name="Logout"
                component={View} // Pantalla vacía porque cerraremos sesión
                options={{
                    title: 'Cerrar Sesión',
                    drawerIcon: ({ color }) => <Ionicons name="log-out-outline" size={22} color="red" />,
                    drawerLabelStyle: { color: 'red' }
                }}
                listeners={{
                    drawerItemPress: (e) => {
                        e.preventDefault();
                        signOut();
                    }
                }}
            />
        </Drawer.Navigator>
    );
}