# Guía Paso a Paso para Generar un APK (Android) con Expo

Esta guía te explicará cómo generar un archivo **APK** instalable para tu aplicación React Native utilizando **EAS Build** (Expo Application Services).

## Prerrequisitos

Necesitas tener **Node.js** instalado y una cuenta en [expo.dev](https://expo.dev/signup).

## Paso 1: Instalar EAS CLI

EAS CLI es la herramienta de línea de comandos que usaremos para construir la app. Abre tu terminal y ejecuta:

```bash
npm install -g eas-cli
```

*Nota: Puede que necesites usar `sudo` en Mac/Linux si tienes problemas de permisos: `sudo npm install -g eas-cli`.*

## Paso 2: Iniciar Sesión en Expo

Ejecuta el siguiente comando e ingresa tus credenciales de Expo cuando se te solicite:

```bash
eas login
```

## Paso 3: Configurar el Proyecto

Vamos a crear el archivo de configuración `eas.json`. Ejecuta:

```bash
eas build:configure
```

1.  Te preguntará en qué plataformas quieres construir. Elige **Android** (o All).
2.  Esto generará un archivo llamado `eas.json` en la raíz de tu proyecto.

## Paso 4: Configurar `eas.json` para Generar un APK

Por defecto, EAS genera un **AAB** (Android App Bundle) para subir a la Play Store. Para pruebas, queremos un **APK** que podamos instalar directamente en el teléfono.

Abre el archivo `eas.json` y modíficalo para que se vea así (agrega la sección `preview` si no existe):

```json
{
  "cli": {
    "version": ">= 7.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "app-bundle"
      }
    }
  },
  "submit": {
    "production": {}
  }
}
```

**Lo importante aquí es:**
*   Creamos un perfil llamado `"preview"`.
*   Establecemos `"buildType": "apk"`.

## Paso 5: Generar el APK

Ahora ejecuta el comando de construcción usando el perfil `preview` que acabamos de configurar:

```bash
eas build -p android --profile preview
```

**¿Qué pasará ahora?**
1.  EAS subirá tu código a los servidores de Expo.
2.  Comenzará el proceso de compilación en la nube (esto puede tomar entre 10 a 20 minutos dependiendo de la cola de espera gratuita).
3.  Al finalizar, te dará un **enlace de descarga** directa para tu archivo `.apk`.

## Paso 6: Instalar en tu Dispositivo

1.  Abre el enlace de descarga en tu teléfono Android.
2.  Descarga el archivo `.apk`.
3.  Tócalo para instalar (es posible que debas permitir la instalación desde "Fuentes desconocidas" o del navegador).

---

### Solución de Problemas Comunes

*   **Error de package name:** Si es la primera vez, EAS te pedirá establecer un "Android Package Name" (ej. `com.tuusuario.syroxtechmobile`). Acepta el sugerido o escribe uno único.
*   **Cola de espera:** Si usas el plan gratuito de Expo, a veces hay que esperar un poco para que inicie el build. ¡Paciencia!
