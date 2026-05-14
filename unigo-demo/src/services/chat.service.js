import api from './api';

// Devuelve la lista de chats accesibles para el usuario: viajes donde es
// conductor o tiene una reserva CONFIRMADA. Cada elemento ya incluye preview
// del ultimo mensaje (texto, fecha) y el rol del usuario en ese chat.
//
// Forma de cada item (ver ChatResumenResponse en backend):
// {
//   idViaje, origen, destino, fechaSalida, estadoViaje,
//   conductor: { id, nombre, username, reputacion, ... },
//   participantesCount,
//   ultimoMensajeTexto, ultimoMensajeFecha, ultimoMensajeIdRemitente,
//   soyConductor
// }
export const getMisChats = async () => {
  const response = await api.get('/user/chats');
  return response.data;
};

// Historial de mensajes de un viaje, en orden cronologico ascendente.
// Cada mensaje: { id, idRemitente, idViaje, texto, fechaEnvio }
export const getHistorialMensajes = async (idViaje) => {
  const response = await api.get(`/user/viajes/${idViaje}/mensajes`);
  return response.data;
};
