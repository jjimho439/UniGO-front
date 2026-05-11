import api from './api';

// Para Pasajeros
// todo: DOS PAGINAS DISTINTAS PARA EL CONDUCTOR Y EL PASAJERO, YA QUE LOS ENDPOINTS SON DIFERENTES
export const getViajeByIdPasajero = async (idViaje) => {
  const response = await api.get(`/user/viajes/${idViaje}/pasajero`);
  return response.data;
};

export const getViajesDisponibles = async () => {
  const response = await api.get('/user/viajes/disponibles');
  return response.data;
};

export const getHistorialViajes = async () => {
  const response = await api.get('/user/viajes/historial');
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

// parche para obtener las reservas de un viaje, ya que no se incluye en el getViajeById
export const getReservasViaje = async (idViaje) => {
  const response = await api.get(`/user/viajes/${idViaje}/reservas`);
  return response.data;
}

export const createViaje = async (viajeRequest) => {
  // viajeRequest: { origen, destino, fechaSalida, plazasDisponibles, precioPorPlaza }
  const response = await api.post('/user/viajes', viajeRequest);
  return response.data;
};

export const updateViaje = async (id, viajRequest) => {
  const response = await api.put(`/user/viajes/${id}`, viajRequest);
  return response.data;
};

export const deleteViaje = async (id) => {
  const response = await api.delete(`/user/viajes/${id}`);
  return response.data;
};

export const cambiaEstadoViaje = async (id, estado) => {
  const response = await api.put(`/user/viajes/${id}/estado?estado=${estado}`);
  return response.data;
};

export const cancelarReservaConductor = async (idViaje, idReserva) => {
  const response = await api.put(`/user/reservas/${idViaje}/reserva/${idReserva}/cancelar`);
  return response.data;
};

export const confirmarReservaConductor = async (idViaje, idReserva) => {
  const response = await api.put(`/user/reservas/${idViaje}/reserva/${idReserva}/confirmar`);
  return response.data;
};