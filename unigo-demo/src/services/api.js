import axios from 'axios';

// La URL Base del Backend
const API_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor de peticiones
api.interceptors.request.use(
  (config) => {
    // Evitamos enviar el token en la ruta de login o register (que son públicas)
    if (!config.url.startsWith('/auth')) {
      const token = localStorage.getItem('accessToken');
      if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor de respuestas para manejar errores globales (ej: 401)
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Si el token expira o es inválido, forzamos logout
    if (error.response && error.response.status === 401) {
      // Opcionalmente podemos intentar un flujo de refresh token aquí
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      // Podríamos redirigir usando window.location.href = '/login' si no queremos depender del router aquí
    }
    return Promise.reject(error);
  }
);

export default api;
