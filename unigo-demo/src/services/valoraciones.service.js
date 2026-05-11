import api from './api';
import { USE_MOCK, mockDelay, mockValoraciones, mockUsuarios } from './mock-data';

// ─── Mock implementations ───────────────────────────────────
const mockService = {
  getValoracionesRecibidas: async () => {
    await mockDelay();
    // Simula usuario logueado id=1 (conductor Carlos)
    return mockValoraciones.filter(v => v.valoradoId === 1);
  },
  getValoracionesDadas: async () => {
    await mockDelay();
    return mockValoraciones.filter(v => v.valoradorId === 1);
  },
  crearValoracion: async (idReserva, puntuacion, comentario) => {
    await mockDelay(600);
    const nueva = {
      id: mockValoraciones.length + 1,
      reservaId: idReserva,
      valoradoId: 3, // simulamos que valoramos al conductor del viaje
      valorado: mockUsuarios[2],
      valoradorId: 1,
      valorador: mockUsuarios[0],
      puntuacion,
      comentario,
      fecha: new Date().toISOString().split('T')[0],
    };
    mockValoraciones.push(nueva);
    return nueva;
  },
};

// ─── API implementations ────────────────────────────────────

// todo: Crear endpoints Backend y encajar estas en conductor y pasajero respectivamente
export const getValoracionesRecibidas = async () => {
  if (USE_MOCK) return mockService.getValoracionesRecibidas();
  const response = await api.get('/user/viaje/valoraciones');
  return response.data;
};

export const getValoracionesDadas = async () => {
  if (USE_MOCK) return mockService.getValoracionesDadas();
  const response = await api.get('/user/reservas/valoraciones');
  return response.data;
};

export const crearValoracion = async (idReserva, puntuacion, comentario) => {
  if (USE_MOCK) return mockService.crearValoracion(idReserva, puntuacion, comentario);
  const response = await api.post(`/user/reservas/${idReserva}/valorar`, { puntuacion, comentario });
  return response.data;
}

// valorarReserva en reserva.service
/*
export const crearValoracion = async (idReserva, puntuacion, comentario) => {
  if (USE_MOCK) return mockService.crearValoracion(idReserva, puntuacion, comentario);
  const response = await api.post('/user/valoraciones', { reservaId: idReserva, puntuacion, comentario });
  return response.data;
};
*/