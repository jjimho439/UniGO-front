import api from './api';

export const getMisVehiculos = async () => {
  const response = await api.get('/user/vehiculos');
  return response.data;
};

export const getVehiculoById = async (id) => {
  const response = await api.get(`/user/vehiculos/${id}`);
  return response.data;
};

export const createVehiculo = async (vehiculoData) => {
  const response = await api.post('/user/vehiculos', vehiculoData);
  return response.data;
};

export const updateVehiculo = async (id, vehiculoData) => {
  const response = await api.put(`/user/vehiculos/${id}`, vehiculoData);
  return response.data;
};

export const deleteVehiculo = async (id) => {
  const response = await api.delete(`/user/vehiculos/${id}`);
  return response.data;
};
