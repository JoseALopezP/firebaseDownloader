import { initializeApp, cert, deleteApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

export async function POST(request) {
  try {
    const body = await request.json();
    const { serviceAccount, collectionName } = body;

    if (!serviceAccount || !collectionName) {
      return Response.json({ error: 'Se requiere el Service Account y el nombre de la colección' }, { status: 400 });
    }

    if (serviceAccount.private_key) {
      serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, '\n');
    }

    const appName = `temp-app-${Date.now()}`;
    const app = initializeApp({
      credential: cert(serviceAccount)
    }, appName);

    const db = getFirestore(app);
    const snapshot = await db.collection(collectionName).get();
    
    // Convertimos los documentos a un formato JSON donde la clave es el ID del documento
    const documents = {};
    snapshot.forEach(doc => {
      documents[doc.id] = doc.data();
    });

    await deleteApp(app);

    return Response.json({ collection: collectionName, data: documents });
  } catch (error) {
    console.error('Error descargando colección:', error);
    return Response.json({ error: error.message || 'Error al obtener los datos de la colección' }, { status: 500 });
  }
}
