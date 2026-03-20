import api from './api';

// Para Pasajeros
export const getViajesDisponibles = async () => {
  const response = await api.get('/user/viajes/disponibles');
  return response.data;
};

// Para Conductores (Mis Viajes)
export const getMisViajes = async () => {
  const response = await api.get('/user/viajes');
  return response.data;
};

export const getViajeById = async (id) => {
  const response = await api.get(`/user/viajes/${id}`);
  return response.data;
};

export const createViaje = async (viajeData) => {
  // viajeData: { origen, destino, fechaSalida, plazasDisponibles, precioPorPlaza }
  const response = await api.post('/user/viajes', viajeData);
  return response.data;
};

export const updateViaje = async (id, viajeData) => {
  const response = await api.put(`/user/viajes/${id}`, viajeData);
  return response.data;
};

export const deleteViaje = async (id) => {
  const response = await api.delete(`/user/viajes/${id}`);
  return response.data;
};
