import api from './api';
import { USE_MOCK, mockDelay, mockReservas, mockViajes, mockUsuarios } from './mock-data';

// ─── Mock implementations ───────────────────────────────────
const mockService = {
  getReservasPasajero: async () => {
    await mockDelay();
    // Simula que el usuario logueado es pasajero id=2
    return mockReservas.filter(r => r.pasajeroId === 2);
  },
  createReserva: async (idViaje) => {
    await mockDelay(600);
    const viaje = mockViajes.find(v => v.id === idViaje);
    const nuevaReserva = {
      id: mockReservas.length + 1,
      viajeId: idViaje,
      viaje,
      pasajeroId: 2,
      pasajero: mockUsuarios[1],
      estado: 'PENDIENTE',
      fechaReserva: new Date().toISOString().split('T')[0],
    };
    mockReservas.push(nuevaReserva);
    return nuevaReserva;
  },
  cancelarReserva: async (idReserva) => {
    await mockDelay(500);
    const reserva = mockReservas.find(r => r.id === idReserva);
    if (reserva) reserva.estado = 'CANCELADA';
    return reserva;
  },
  getReservasConductor: async () => {
    await mockDelay();
    // Simula que el conductor logueado es id=1
    const misViajes = mockViajes.filter(v => v.conductorId === 1).map(v => v.id);
    return mockReservas.filter(r => misViajes.includes(r.viajeId));
  },
  getReservasPorViaje: async (idViaje) => {
    await mockDelay();
    return mockReservas.filter(r => r.viajeId === Number(idViaje));
  },
  updateEstadoReserva: async (idViaje, idReserva, estado) => {
    await mockDelay(500);
    const reserva = mockReservas.find(r => r.id === idReserva);
    if (reserva) reserva.estado = estado;
    return reserva;
  },
};

// ─── API implementations ────────────────────────────────────
export const getReservasPasajero = async () => {
  if (USE_MOCK) return mockService.getReservasPasajero();
  const response = await api.get('/user/reservas');
  return response.data;
};

export const getReservaById = async (id) => {
  if (USE_MOCK) return mockService.getReservasPasajero().then(reservas => reservas.find(r => r.id === id));
  const response = await api.get(`/user/reservas/${id}`);
  return response.data;
};

export const getReservaByEstado = async (estado) => {
  if (USE_MOCK) return mockService.getReservasPasajero().then(reservas => reservas.find(r => r.estado === estado));
  const response = await api.get(`/user/reservas/estado?estado=${estado}`);
  return response.data;
};

export const createReserva = async (idViaje) => {
  if (USE_MOCK) return mockService.createReserva(idViaje);
  const response = await api.post(`/user/reservas?idViaje=${idViaje}`);
  return response.data;
};

// Conductor
export const updateEstadoReserva = async (idViaje, idReserva, estado) => {
  if (USE_MOCK) return mockService.updateEstadoReserva(idReserva, estado);
  const estadoNorm = estado.trim().toUpperCase();
  if (estadoNorm === 'CANCELADA') {
    const response = await api.put(`/user/viajes/${idViaje}/reserva/${idReserva}/cancelar`);
    return response.data;
  } else if (estadoNorm === 'CONFIRMADA') {
    const response = await api.put(`/user/viajes/${idViaje}/reserva/${idReserva}/confirmar`);
    return response.data;
  } else {
    throw new Error('Estado no válido');
  }
};

export const cancelarReserva = async (idReserva) => {
  if (USE_MOCK) return mockService.cancelarReserva(idReserva);
  const response = await api.put(`/user/reservas/${idReserva}/cancelar`);
  return response.data;
}

const valorarReserva = async (idReserva, idViaje, valNum, valText) => {
  const response = await api.put(`/user/reservas/${idReserva}/valorar?idViaje=${idViaje}&valNum=${valNum}&valText=${valText}`);
  return response.data;
};

export const getReservasConductor = async () => {
  if (USE_MOCK) return mockService.getReservasConductor();
  const response = await api.get('/user/conductor/reservas');
  return response.data;
};

// Se ven en viaje pero se puede hacer
/*

export const updateEstadoReserva = async (idReserva, estado) => {
  if (USE_MOCK) return mockService.updateEstadoReserva(idReserva, estado);
  const response = await api.put(`/user/reservas/${idReserva}/estado?estado=${estado}`);
  return response.data;
};
*/

// Desde viaje
export const getReservasPorViaje = async (idViaje) => {
  if (USE_MOCK) return mockService.getReservasPorViaje(idViaje);
  const response = await api.get(`/user/viajes/${idViaje}/reservas`);
  return response.data;
};