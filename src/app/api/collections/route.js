import { initializeApp, cert, deleteApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

export async function POST(request) {
  try {
    const body = await request.json();
    const { serviceAccount } = body;

    if (!serviceAccount) {
      return Response.json({ error: 'Faltan las credenciales (Service Account)' }, { status: 400 });
    }

    // Asegurarse de que los saltos de línea se interpreten correctamente
    if (serviceAccount.private_key) {
      serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, '\n');
    }

    // Inicializamos una app temporal para evitar colisiones si se usa varias veces
    const appName = `temp-app-${Date.now()}`;
    const app = initializeApp({
      credential: cert(serviceAccount)
    }, appName);

    const db = getFirestore(app);
    const collections = await db.listCollections();
    const collectionIds = collections.map(col => col.id);

    // Limpiamos la app temporal
    await deleteApp(app);

    return Response.json({ collections: collectionIds });
  } catch (error) {
    console.error('Error listando colecciones:', error);
    return Response.json({ error: error.message || 'Error desconocido al conectar con Firebase' }, { status: 500 });
  }
}
