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

export const getVehiculoById = async (id) => {
  const response = await api.get(`/admin/vehiculos/${id}`);
  return response.data;
};

export const createVehiculo = async (idConductor, vehiculoRequest) => {
  const response = await api.post(`/admin/vehiculos/${idConductor}`, vehiculoRequest);
  return response.data;
};

export const updateVehiculo = async (id, idConductor, vehiculoRequest) => {
  const response = await api.put(`/admin/vehiculos/${id}?idConductor=${idConductor}`, vehiculoRequest);
  return response.data;
};

export const deleteVehiculo = async (id) => {
  const response = await api.delete(`/admin/vehiculos/${id}`);
  return response.data;
}

// Roles / Usuarios
//Pasajeros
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

//Conductores
export const getAllConductores = async () => {
  const response = await api.get('/admin/conductores');
  return response.data;
};

export const getConductoresByIdUsuario = async (idUsuario) => {
  const response = await api.get(`/admin/conductores/${idUsuario}`);
  return response.data;
};

export const createConductorByIdUsuario = async (idUsuario) => {
  const response = await api.post(`/admin/conductores/${idUsuario}`);
  return response.data;
};

export const updateConductorByIdUsuario = async (idUsuario, idConductor, reputacion) => {
  const response = await api.put(`/admin/conductores/${idUsuario}?idConductor=${idConductor}&reputacion=${reputacion}`);
  return response.data;
};

export const deleteConductorByIdUsuario = async (idUsuario) => {
  const response = await api.delete(`/admin/conductores/${idUsuario}`);
  return response.data;
}

export const getByReputacionMinima = async (reputacionMinima) => {
  const response = await api.get(`/admin/conductores/searchByReputacion?mayorQue=${reputacionMinima}`);
  return response.data;
};

//Usuarios
export const getAllUsuarios = async () => {
  const response = await api.get('/admin/usuarios');
  return response.data;
};

/*
  registerRequest {
    private String nombre;
    private String username;
    private String email;
    private String password;
  }
*/
export const createUsuario = async (registerRequest) => {
  const response = await api.post('/admin/usuarios/nuevo', registerRequest);
  return response.data;
};

export const cambiarRolUsuario = async (id, rol) => {
  const response = await api.put(`/admin/usuarios/${id}/rol?rol=${rol}`);
  return response.data;
};

export const banearUsuario = async (id) => {
  const response = await api.put(`/admin/usuarios/${id}/ban`);
  return response.data;
};

export const desbanearUsuario = async (id) => {
  const response = await api.put(`/admin/usuarios/${id}/unban`);
  return response.data;
};