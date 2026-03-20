import api from './api';

export const getMiPerfil = async () => {
  const response = await api.get('/user/conductores/me');
  return response.data;
};
