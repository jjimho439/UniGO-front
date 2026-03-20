import api from './api';

export const login = async (username, password) => {
  const response = await api.post('/auth/login', { username, password });
  return response.data;
};

export const register = async (userData) => {
  // Según backend-api.md, el body es: { "nombre", "username", "email", "password" }
  // La respuesta exitosa devuelve el token en la cabecera 'Authorization'
  const response = await api.post('/auth/register', userData);
  
  // Extraemos el token si viene en los headers
  const authHeader = response.headers['authorization'];
  let access = null;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    access = authHeader.replace('Bearer ', '');
  }
  
  return { access }; // Mockeamos la estructura para que funcione junto a loginContext si hace el login automático
};

export const refresh = async (refreshToken) => {
  const response = await api.post('/auth/refresh', { refresh: refreshToken });
  return response.data;
};
