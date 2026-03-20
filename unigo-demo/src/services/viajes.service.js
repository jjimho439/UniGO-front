import api from './api';

export const getViajesDisponibles = async () => {
  const response = await api.get('/user/viajes/disponibles');
  return response.data;
};
