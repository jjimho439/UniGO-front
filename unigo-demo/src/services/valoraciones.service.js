import api from './api';

// Valoraciones recibidas por el usuario actual en su rol de conductor.
// Forma de cada item (ver ValoracionResponse en backend): {
//   idReserva, idViaje, puntuacion, comentario, fecha,
//   origen, destino,
//   otroIdUsuario, otroNombre, otroUsername
// }
export const getValoracionesRecibidas = async () => {
  const response = await api.get('/user/valoraciones/recibidas');
  return response.data;
};

// Valoraciones dadas por el usuario actual en su rol de pasajero.
export const getValoracionesDadas = async () => {
  const response = await api.get('/user/valoraciones/dadas');
  return response.data;
};

// Crea (puntua) una reserva. El endpoint real es:
//   PUT /user/reservas/{idReserva}/valorar?valNum=&valText=
// Requiere reserva CONFIRMADA y viaje ya realizado (fecha pasada o COMPLETADO).
export const crearValoracion = async (idReserva, puntuacion, comentario) => {
  const params = new URLSearchParams();
  params.set('valNum', String(puntuacion));
  params.set('valText', comentario || '');
  const response = await api.put(`/user/reservas/${idReserva}/valorar?${params.toString()}`);
  return response.data;
};
