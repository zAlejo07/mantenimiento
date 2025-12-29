import { createContext, useState, useEffect } from 'react';

export const MantenContext = createContext();

export function MantenContextProvider({ children }) {

    const [inputs, setInputs] = useState({});
    const [loader, setLoader] = useState(true);
    const [admin, setAdmin] = useState(false);
    const [tokenSession, setTokenSessionState] = useState(null);

    // Siempre lee el token de localStorage al montar el proveedor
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
    useEffect(() => {
        const token = localStorage.getItem('authToken');
        let validToken = null;
        if (isTokenValid(token)) {
            validToken = token;
        } else {
            localStorage.removeItem('authToken');
        }
        setTokenSessionState(validToken);
        setLoader(false); // Solo después de validar el token
        // Sincroniza el token con localStorage en tiempo real
        const syncToken = () => {
            const t = localStorage.getItem('authToken');
            if (isTokenValid(t)) {
                setTokenSessionState(t);
            } else {
                setTokenSessionState(null);
                localStorage.removeItem('authToken');
            }
        };
        window.addEventListener('storage', syncToken);
        return () => window.removeEventListener('storage', syncToken);
    }, []);

    const setTokenSession = (token) => {
        if (isTokenValid(token)) {
            setTokenSessionState(token);
            localStorage.setItem('authToken', token);
        } else {
            setTokenSessionState(null);
            localStorage.removeItem('authToken');
        }
    };

    return (
        <MantenContext.Provider
            value={{
                inputs,
                setInputs,
                loader,
                setLoader,
                admin,
                setAdmin,
                tokenSession,
                setTokenSession,
            }}
        >
            {children}
        </MantenContext.Provider>
    );
}
