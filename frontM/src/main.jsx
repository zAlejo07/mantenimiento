import React from 'react'
import ReactDOM from 'react-dom/client'
import './styles.css'
import { MantenimientoApp } from './MantenimientoApp.jsx'
import { SnackbarProvider } from 'notistack'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SnackbarProvider 
      maxSnack={3}
      anchorOrigin={{
        vertical: 'top',
        horizontal: 'right',
      }}
      autoHideDuration={3000}
    >
      <MantenimientoApp />
    </SnackbarProvider>
  </React.StrictMode>
)
