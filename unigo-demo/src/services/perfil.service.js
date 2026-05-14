import api from './api';

export const getMiPerfil = async () => {
  const response = await api.get('/user/perfil');
  return response.data;
};
