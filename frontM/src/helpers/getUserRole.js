// Decodifica el JWT y extrae el rol del usuario
export function getUserRole(token) {
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.rol || null;
  } catch (e) {
    return null;
  }
}
