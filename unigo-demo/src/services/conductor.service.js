import api from './api';

export const getMiPerfil = async () => {
  const response = await api.get('/user/conductores/me');
  return response.data;
};

export const getByReputacionMinima = async (reputacionMinima) => {
  const response = await api.get(`/user/conductores/searchByReputacion?mayorQue=${reputacionMinima}`);
  return response.data;
};