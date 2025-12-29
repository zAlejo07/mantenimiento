import React from 'react'
import ReactDOM from 'react-dom/client'
import './styles.css'

// Componente de prueba simple
const TestApp = () => {
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial' }}>
      <h1>Test App - Verificando si React funciona</h1>
      <p>Si ves este mensaje, React está funcionando correctamente.</p>
      <p>Fecha actual: {new Date().toLocaleDateString()}</p>
    </div>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <TestApp />
  </React.StrictMode>
)