import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Image, StyleSheet, Text, View, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import { registerRequest } from '../services/authService';
import { useNavigation } from '@react-navigation/native';


const logo = require('../../assets/logo.png');

export default function RegisterScreen() {

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [cargando, setCargando] = useState(false);
    const navigation = useNavigation();


    const registrar = async () => {
        if (!email || !password || !name) {
            Alert.alert("Error", "Por favor ingrese todos los campos")
            return;
        }

        setCargando(true)

        try {
            await registerRequest(name, email, password)
            Alert.alert("Éxito", "Registro exitoso", [
                { text: "OK", onPress: () => navigation.navigate("Login") }
            ]);
        } catch (error) {
            const errorMessage = typeof error === 'string' ? error : (error.message || 'Error desconocido');
            Alert.alert("Error", errorMessage);
        } finally {
            setCargando(false)
        }


    }

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <Image source={logo} style={{ width: 50, height: 50 }} />
            <Text style={styles.textLogin}>Registro</Text>
            <TextInput style={styles.input} placeholder="Nombre"
                placeholderTextColor={"#94a3b8"}
                value={name}
                onChangeText={setName}
            />
            <TextInput style={styles.input} placeholder="Correo Electronico"
                placeholderTextColor={"#94a3b8"}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
            />
            <TextInput style={styles.input} placeholder="Contraseña"
                placeholderTextColor={"#94a3b8"}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={true}
            />
            <TouchableOpacity style={[styles.boton, cargando && styles.botonDeshabilitado]} onPress={registrar}>
                {cargando ? (<ActivityIndicator color="#fff" />) : (<Text style={styles.textoBoton}>Registrarse</Text>)}
            </TouchableOpacity>
            <Text style={styles.textRegister}>¿Ya tienes cuenta?</Text>
            <TouchableOpacity style={styles.botonLink} onPress={() => navigation.navigate("Login")}><Text style={styles.link}>Iniciar Sesion</Text></TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f172a',
        alignItems: 'center',
        justifyContent: 'center',
    },
    touchableHighlight: {
        backgroundColor: '#1e293b',
        padding: 10,
        borderRadius: 5,
        width: 125,
        alignItems: 'center',
    },
    textLogin: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#f8fafc',
        marginBottom: 20,
    },
    input: {
        height: 55,
        backgroundColor: '#1e293b',
        borderRadius: 12,
        paddingHorizontal: 15,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#334155',
        fontSize: 14,
        width: '100%',
        maxWidth: 300,
        color: '#f8fafc',
    },
    boton: {
        backgroundColor: '#3b82f6',
        height: 50,
        width: '100%',
        maxWidth: 150,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
    },
    botonDeshabilitado: {
        backgroundColor: '#64748b',
    },
    textoBoton: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },
    botonLink: {
        padding: 5,
        alignItems: 'center',
        marginTop: 3,
    },
    textRegister: {
        color: '#94a3b8',
        textAlign: 'center',
        marginBottom: 10,
        marginTop: 15,
        fontSize: 14,
    },
    link: {
        color: '#3b82f6',
        textAlign: 'center',
        fontWeight: 'bold'
    }
});
