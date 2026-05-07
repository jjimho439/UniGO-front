import api from './api';

// Viajes
export const getAllViajes = async () => {
  const response = await api.get('/admin/viajes');
  return response.data;
};

export const getViajeById = async (id) => {
  const response = await api.get(`/admin/viajes/${id}`);
  return response.data;
};

//todo: ver estructura de ViajeRequest 
/*
  private Integer id;
  private String origen;
  private String destino;
  private LocalDate fechaSalida;
  private Integer plazasDisponibles;
  private Double precioPorPlaza;
*/
export const createViajeAdmin = async (idConductor, viajeRequest) => {
  const response = await api.post(`/admin/viajes/${idConductor}`, viajeRequest);
  return response.data;
};


export const updateViajeAdmin = async (id, viajeRequest) => {
  const response = await api.put(`/admin/viajes/${id}`, viajeRequest);
  return response.data;
};

export const deleteViajeAdmin = async (id) => {
  const response = await api.delete(`/admin/viajes/${id}`);
  return response.data;
};

export const getViajeByEstadoAdmin = async (estado) => {
  const response = await api.get(`/admin/viajes/estado?estado=${estado}`);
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

//todo: resto de cruds Vehiculos admin

// Roles / Usuarios
export const getAllPasajeros = async () => {
  const response = await api.get('/admin/pasajeros');
  return response.data;
};

export const getPasajeroByIdUsuario = async (idUsuario) => {
  const response = await api.get(`/admin/pasajeros/${idUsuario}`);
  return response.data;
};

export const createPasajero = async (idUsuario) => {
  const response = await api.post(`/admin/pasajeros/${idUsuario}`);
  return response.data;
};

export const getAllConductores = async () => {
  const response = await api.get('/admin/conductores');
  return response.data;
};

export const cambiarRolUsuario = async (id, rol) => {
  const response = await api.put(`/admin/usuarios/${id}/rol?rol=${rol}`);
  return response.data;
};