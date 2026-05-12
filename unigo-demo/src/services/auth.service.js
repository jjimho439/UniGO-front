import api from './api';

export const login = async (username, password) => {
  const response = await api.post('/auth/login', { username, password });
  return response.data;
};

export const register = async (userData) => {
  const response = await api.post('/auth/register', userData);
  return response.data; // { access, refresh }
};

export const refresh = async (refreshToken) => {
  const response = await api.post('/auth/refresh', { refresh: refreshToken });
  return response.data;
};
