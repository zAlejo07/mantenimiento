// ProtectedRoute.js
import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { MantenContext } from '../Context';
// Función para validar expiración de token JWT
function isTokenValid(token) {
  if (!token) return false;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    if (!payload.exp) return true;
    const now = Math.floor(Date.now() / 1000);
    return payload.exp > now;
  } catch (e) {
    return false;
  }
}

//Verificamos si existe el Token, y en caso de que no, volvemos al Login
export const LoginRoute = ({ children }) => {
    const { tokenSession } = useContext(MantenContext);
    if (tokenSession && isTokenValid(tokenSession)) {
        return <Navigate to="/admin" replace />;
    }
    return children;
};

