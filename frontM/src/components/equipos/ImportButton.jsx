import axiosInstance from '@/helpers/axiosConfig';
import React, { useRef, useState } from 'react';

const ImportButton = () => {
  const [file, setFile] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [errorList, setErrorList] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (event) => {
    setFile(event.target.files[0]);
  };

  const handleSelectFile = () => {
    fileInputRef.current.click(); // Esto dispara el diálogo de archivo
  };

  const handleUpload = async () => {
    if (!file) {
      alert('Por favor selecciona un archivo primero.');
      return;
    }
    console.log('Archivo seleccionado:', file); // Log para verificar el archivo

    const formData = new FormData();
  formData.append('excelEquipos', file); // Replace 'excelEquipos' with the correct field name

    try {
      // Subir el archivo al backend
      const response = await axiosInstance.post(
        `${import.meta.env.VITE_API_URL}/equipos/importar`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      if (response.data.errores) {
        setErrorMsg('Se encontraron errores en el archivo. Corrige y vuelve a intentar.');
        setErrorList(response.data.errores);
        setShowModal(true);
      } else if (response.data.error) {
        setErrorMsg(response.data.error);
        setErrorList([]);
        setShowModal(true);
      } else if (response.data.message) {
        setErrorMsg("");
        setErrorList([]);
        alert(response.data.message);
      }
      setFile(null); // Resetear el archivo seleccionado después de la carga
    } catch (error) {
      console.error('Error al cargar el archivo:', error);
      setErrorMsg('Error al cargar el archivo');
      setErrorList([]);
      setShowModal(true);
    }
  };

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 16, marginBottom: 8 }}>
        <button
          onClick={handleSelectFile}
          className="bg-[#1565c0] text-white font-semibold py-2 px-4 rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
          style={{ minWidth: 180 }}
        >
          Seleccionar archivo
        </button>
        <input
          type="file"
          ref={fileInputRef}
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
        {file && (
          <button
            onClick={handleUpload}
            className="bg-[#1565c0] text-white font-semibold py-2 px-4 rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
            style={{ minWidth: 180 }}
          >
            Registrar Equipos
          </button>
        )}
      </div>
      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.25)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#fff', borderRadius: 12, padding: '32px 28px', boxShadow: '0 2px 16px #0002', minWidth: 350, maxWidth: 700 }}>
            <h2 style={{ color: '#d32f2f', fontWeight: 'bold', marginBottom: 16, fontSize: '1.3em' }}>Error al importar equipos</h2>
            <div style={{ color: '#d32f2f', fontSize: '1.08em', marginBottom: 18 }}>{errorMsg}</div>
            {errorList.length > 0 && (
              <div style={{ maxHeight: 320, overflowY: 'auto', marginBottom: 18 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '1em' }}>
                  <thead>
                    <tr style={{ background: '#fdecea', color: '#d32f2f', fontWeight: 'bold' }}>
                      <th style={{ padding: '6px 12px', borderBottom: '1px solid #f5c6cb' }}>Fila</th>
                      <th style={{ padding: '6px 12px', borderBottom: '1px solid #f5c6cb' }}>Columna</th>
                      <th style={{ padding: '6px 12px', borderBottom: '1px solid #f5c6cb' }}>Error</th>
                    </tr>
                  </thead>
                  <tbody>
                    {errorList.map((err, idx) => (
                      <tr key={idx}>
                        <td style={{ padding: '6px 12px', borderBottom: '1px solid #f5c6cb' }}>{err.fila}</td>
                        <td style={{ padding: '6px 12px', borderBottom: '1px solid #f5c6cb' }}>{err.columna}</td>
                        <td style={{ padding: '6px 12px', borderBottom: '1px solid #f5c6cb' }}>{err.error}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <button
              onClick={() => setShowModal(false)}
              style={{ background: '#1565c0', color: 'white', border: 'none', borderRadius: 6, padding: '8px 24px', fontWeight: 'bold', cursor: 'pointer', fontSize: '1em' }}
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default ImportButton;
