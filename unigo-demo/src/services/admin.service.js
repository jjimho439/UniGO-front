import api from './api';

// Viajes
export const getAllViajes = async () => {
  const response = await api.get('/admin/viajes');
  return response.data;
};

export const deleteViajeAdmin = async (id) => {
  const response = await api.delete(`/admin/viajes/${id}`);
  return response.data;
};

export const updateViajeEstadoAdmin = async (id, estado) => {
  // Según backend documentado: PUT /admin/viajes/{id}/estado?estado={estado}
  const response = await api.put(`/admin/viajes/${id}/estado?estado=${estado}`);
  return response.data;
};

// Vehículos
export const getAllVehiculos = async () => {
  const response = await api.get('/admin/vehiculos');
  return response.data;
};

// Roles / Usuarios
export const getAllPasajeros = async () => {
  const response = await api.get('/admin/pasajeros');
  return response.data;
};

export const getAllConductores = async () => {
  const response = await api.get('/admin/conductores');
  return response.data;
};
