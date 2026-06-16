# Firebase Firestore Downloader

Esta aplicación te permite conectarte a tu proyecto de Firebase, listar las colecciones de Firestore y descargarlas fácilmente en formato JSON.

## Requisitos Previos: Service Account Key

Para que la aplicación pueda **listar dinámicamente las colecciones** de Firestore, necesita permisos de administrador. La configuración web clásica de Firebase (la que empieza con `apiKey`, `authDomain`, etc.) **no tiene permisos para listar colecciones** por motivos de seguridad.

Por lo tanto, necesitas generar un archivo de **Service Account Key** (Clave de cuenta de servicio) desde la consola de Firebase.

### ¿Cómo obtener el archivo Service Account Key?

1. Ve a la consola de Firebase: [https://console.firebase.google.com/](https://console.firebase.google.com/)
2. Abre tu proyecto (`uapyt-c78ae`).
3. Haz clic en el icono del engranaje (⚙️) junto a "Project Overview" (Descripción general del proyecto) en el menú de la izquierda y selecciona **"Project settings"** (Configuración del proyecto).
4. Ve a la pestaña **"Service accounts"** (Cuentas de servicio).
5. Asegúrate de que "Node.js" esté seleccionado y haz clic en el botón **"Generate new private key"** (Generar nueva clave privada).
6. Haz clic en "Generate key" en el modal de confirmación.
7. Se descargará un archivo `.json`. **Ese es el archivo que debes subir o pegar en esta aplicación**.

> **⚠️ Advertencia de Seguridad:** Este archivo JSON contiene claves privadas que otorgan acceso total a tu base de datos. **Nunca lo subas a GitHub ni lo compartas públicamente.** Esta aplicación procesa este archivo localmente en tu propia máquina.

## Cómo ejecutar la aplicación

1. Asegúrate de tener Node.js instalado.
2. Abre una terminal en la carpeta del proyecto.
3. Instala las dependencias:
   ```bash
   npm install
   ```
4. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```
5. Abre [http://localhost:3000](http://localhost:3000) en tu navegador.
6. Sube el archivo JSON que descargaste en los pasos anteriores. ¡Y listo!
