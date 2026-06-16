'use client';

import { useState, useRef } from 'react';

export default function Home() {
  const [serviceAccount, setServiceAccount] = useState(null);
  const [fileName, setFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [collections, setCollections] = useState([]);
  const [downloadingCol, setDownloadingCol] = useState(null);

  const fileInputRef = useRef(null);

  const handleFile = (file) => {
    setError('');
    if (!file) return;

    if (file.type !== 'application/json' && !file.name.endsWith('.json')) {
      setError('Por favor, sube un archivo JSON válido.');
      return;
    }

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const json = JSON.parse(e.target.result);
        if (!json.project_id || !json.private_key) {
          setError('El archivo JSON no parece ser un Service Account válido.');
          return;
        }
        setServiceAccount(json);
        fetchCollections(json);
      } catch (err) {
        setError('Error al leer el archivo JSON.');
      }
    };
    reader.readAsText(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const fetchCollections = async (credentials) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/collections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serviceAccount: credentials }),
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error);
      
      setCollections(data.collections);
    } catch (err) {
      setError(err.message);
      setServiceAccount(null);
      setFileName('');
    } finally {
      setLoading(false);
    }
  };

  const downloadCollection = async (colName) => {
    setDownloadingCol(colName);
    setError('');
    try {
      const res = await fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serviceAccount, collectionName: colName }),
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error);

      const blob = new Blob([JSON.stringify(data.data, null, 2)], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${colName}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

    } catch (err) {
      setError(`Error descargando ${colName}: ${err.message}`);
    } finally {
      setDownloadingCol(null);
    }
  };

  return (
    <main className="container">
      <header>
        <h1>Firebase Exporter</h1>
        <p className="subtitle">Herramienta para descargar colecciones de Firestore a formato JSON</p>
      </header>

      {error && (
        <div className="alert alert-error">
          <strong>Error:</strong> {error}
        </div>
      )}

      {!serviceAccount && (
        <section className="card">
          <h2>Autenticación (Service Account)</h2>
          <p className="subtitle" style={{ marginBottom: '15px' }}>
            Selecciona el archivo JSON de credenciales de administrador de Firebase.
          </p>

          <div style={{ backgroundColor: '#fff3cd', padding: '15px', border: '1px solid #ffeeba', marginBottom: '20px', fontSize: '14px', color: '#856404' }}>
            <strong>¿Cómo obtener este archivo JSON?</strong>
            <ol style={{ paddingLeft: '20px', marginTop: '10px', lineHeight: '1.8' }}>
              <li>Ve a la <a href="https://console.firebase.google.com/" target="_blank" rel="noreferrer" style={{ color: '#0056b3' }}>Consola de Firebase</a> y abre tu proyecto.</li>
              <li>Haz clic en el ícono de engranaje (⚙️) y entra a <strong>Configuración del proyecto</strong>.</li>
              <li>Navega a la pestaña <strong>Cuentas de servicio</strong>.</li>
              <li>Haz clic en el botón <strong>Generar nueva clave privada</strong>.</li>
              <li>Descarga el archivo <code>.json</code> y arrástralo en el recuadro de abajo.</li>
            </ol>
          </div>

          <div 
            className={`file-drop-area ${isDragging ? 'drag-active' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              className="file-input" 
              accept=".json"
              onChange={(e) => handleFile(e.target.files[0])}
            />
            {loading ? (
              <div className="text-center loader">
                <p>Cargando colecciones...</p>
              </div>
            ) : (
              <div className="text-center">
                <span className="icon">📄</span>
                <p><strong>Haz clic o arrastra el archivo .json aquí</strong></p>
                <p style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                  Procesamiento local, el archivo no se envía a ningún servidor externo.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {serviceAccount && !loading && collections.length >= 0 && (
        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2>Colecciones Disponibles</h2>
            <button 
              className="btn" 
              style={{ backgroundColor: '#f0f0f0', color: '#333', borderColor: '#ccc' }}
              onClick={() => { setServiceAccount(null); setCollections([]); }}
            >
              Cerrar / Cambiar JSON
            </button>
          </div>
          
          <div className="file-status">
            ✓ Conectado: {fileName}
          </div>

          {collections.length === 0 ? (
            <div className="text-center" style={{ padding: '30px', color: '#666' }}>
              <p>No se encontraron colecciones en este proyecto.</p>
            </div>
          ) : (
            <ul className="collections-list">
              {collections.map(col => (
                <li key={col} className="collection-item">
                  <span className="collection-name">📂 {col}</span>
                  <button 
                    className="btn" 
                    onClick={() => downloadCollection(col)}
                    disabled={downloadingCol === col}
                  >
                    {downloadingCol === col ? 'Descargando...' : 'Descargar JSON'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </main>
  );
}
