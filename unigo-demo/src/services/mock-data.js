// ============================================================
// UniGO — Mock Data
// Datos realistas para desarrollo frontend sin backend.
// Cuando el backend esté listo, desactiva USE_MOCK en cada service.
// ============================================================

export const USE_MOCK = false;

// Helper: simula latencia de red
export const mockDelay = (ms = 400) =>
  new Promise((resolve) => setTimeout(resolve, ms));

// ─── Usuarios ───────────────────────────────────────────────
export const mockUsuarios = [
  { id: 1, nombre: 'Carlos García', username: 'carlos.garcia', email: 'carlos.garcia@universidad.edu', rol: 'CONDUCTOR', reputacion: 4.7 },
  { id: 2, nombre: 'María López', username: 'maria.lopez', email: 'maria.lopez@universidad.edu', rol: 'PASAJERO', reputacion: 4.9 },
  { id: 3, nombre: 'Alejandro Ruiz', username: 'alex.ruiz', email: 'alex.ruiz@universidad.edu', rol: 'CONDUCTOR', reputacion: 4.5 },
  { id: 4, nombre: 'Lucía Fernández', username: 'lucia.fdez', email: 'lucia.fdez@universidad.edu', rol: 'PASAJERO', reputacion: 5.0 },
  { id: 5, nombre: 'Pablo Martín', username: 'pablo.martin', email: 'pablo.martin@universidad.edu', rol: 'CONDUCTOR', reputacion: 4.2 },
  { id: 6, nombre: 'Ana Torres', username: 'ana.torres', email: 'ana.torres@universidad.edu', rol: 'PASAJERO', reputacion: 4.8 },
  { id: 7, nombre: 'Javier Sánchez', username: 'javi.sanchez', email: 'javi.sanchez@universidad.edu', rol: 'CONDUCTOR', reputacion: 3.9 },
  { id: 8, nombre: 'Elena Morales', username: 'elena.morales', email: 'elena.morales@universidad.edu', rol: 'PASAJERO', reputacion: 4.6 },
];

// ─── Vehículos ──────────────────────────────────────────────
export const mockVehiculos = [
  { id: 1, conductorId: 1, marca: 'Toyota', modelo: 'Yaris', color: 'Blanco', matricula: '1234ABC', plazas: 4 },
  { id: 2, conductorId: 3, marca: 'Seat', modelo: 'Ibiza', color: 'Rojo', matricula: '5678DEF', plazas: 4 },
  { id: 3, conductorId: 5, marca: 'Volkswagen', modelo: 'Polo', color: 'Gris', matricula: '9012GHI', plazas: 4 },
  { id: 4, conductorId: 7, marca: 'Renault', modelo: 'Clio', color: 'Azul', matricula: '3456JKL', plazas: 4 },
  { id: 5, conductorId: 1, marca: 'Ford', modelo: 'Focus', color: 'Negro', matricula: '7890MNO', plazas: 5 },
];

// ─── Viajes ─────────────────────────────────────────────────
const hoy = new Date();
const enDias = (d) => {
  const f = new Date(hoy);
  f.setDate(f.getDate() + d);
  return f.toISOString().split('T')[0];
};

export const mockViajes = [
  { id: 1, conductorId: 1, conductor: mockUsuarios[0], origen: 'Estación Santa Justa, Sevilla', destino: 'Campus Reina Mercedes', fechaSalida: enDias(1), horaSalida: '08:00', plazasDisponibles: 3, precioPorPlaza: 1.50, estadoViaje: 'DISPONIBLE', origenCoords: [37.3919, -5.9752], destinoCoords: [37.3580, -5.9867] },
  { id: 2, conductorId: 3, conductor: mockUsuarios[2], origen: 'Triana, Sevilla', destino: 'ETSII Campus Reina Mercedes', fechaSalida: enDias(1), horaSalida: '08:30', plazasDisponibles: 2, precioPorPlaza: 1.00, estadoViaje: 'DISPONIBLE', origenCoords: [37.3826, -6.0048], destinoCoords: [37.3580, -5.9867] },
  { id: 3, conductorId: 5, conductor: mockUsuarios[4], origen: 'Dos Hermanas', destino: 'Campus Pirotecnia', fechaSalida: enDias(2), horaSalida: '07:45', plazasDisponibles: 4, precioPorPlaza: 2.00, estadoViaje: 'DISPONIBLE', origenCoords: [37.2833, -5.9243], destinoCoords: [37.3772, -5.9870] },
  { id: 4, conductorId: 7, conductor: mockUsuarios[6], origen: 'Alcalá de Guadaíra', destino: 'Facultad de Derecho', fechaSalida: enDias(2), horaSalida: '09:00', plazasDisponibles: 1, precioPorPlaza: 2.50, estadoViaje: 'DISPONIBLE', origenCoords: [37.3375, -5.8419], destinoCoords: [37.3772, -5.9830] },
  { id: 5, conductorId: 1, conductor: mockUsuarios[0], origen: 'Campus Reina Mercedes', destino: 'Estación Santa Justa, Sevilla', fechaSalida: enDias(1), horaSalida: '14:00', plazasDisponibles: 3, precioPorPlaza: 1.50, estadoViaje: 'DISPONIBLE', origenCoords: [37.3580, -5.9867], destinoCoords: [37.3919, -5.9752] },
  { id: 6, conductorId: 3, conductor: mockUsuarios[2], origen: 'Nervión, Sevilla', destino: 'Campus Cartuja', fechaSalida: enDias(3), horaSalida: '08:15', plazasDisponibles: 3, precioPorPlaza: 1.25, estadoViaje: 'DISPONIBLE', origenCoords: [37.3886, -5.9740], destinoCoords: [37.4098, -6.0020] },
  { id: 7, conductorId: 5, conductor: mockUsuarios[4], origen: 'Mairena del Aljarafe', destino: 'ETSII Campus Reina Mercedes', fechaSalida: enDias(4), horaSalida: '07:30', plazasDisponibles: 2, precioPorPlaza: 2.00, estadoViaje: 'DISPONIBLE', origenCoords: [37.3450, -6.0650], destinoCoords: [37.3580, -5.9867] },
  { id: 8, conductorId: 1, conductor: mockUsuarios[0], origen: 'Los Remedios, Sevilla', destino: 'Campus Pirotecnia', fechaSalida: enDias(-2), horaSalida: '08:00', plazasDisponibles: 0, precioPorPlaza: 1.50, estadoViaje: 'COMPLETADO', origenCoords: [37.3750, -6.0050], destinoCoords: [37.3772, -5.9870] },
  { id: 9, conductorId: 3, conductor: mockUsuarios[2], origen: 'Camas', destino: 'Campus Reina Mercedes', fechaSalida: enDias(-5), horaSalida: '08:45', plazasDisponibles: 0, precioPorPlaza: 1.75, estadoViaje: 'COMPLETADO', origenCoords: [37.4014, -6.0330], destinoCoords: [37.3580, -5.9867] },
];

// ─── Reservas ───────────────────────────────────────────────
export const mockReservas = [
  { id: 1, viajeId: 1, viaje: mockViajes[0], pasajeroId: 2, pasajero: mockUsuarios[1], estado: 'CONFIRMADA', fechaReserva: enDias(-1) },
  { id: 2, viajeId: 1, viaje: mockViajes[0], pasajeroId: 4, pasajero: mockUsuarios[3], estado: 'PENDIENTE', fechaReserva: enDias(0) },
  { id: 3, viajeId: 2, viaje: mockViajes[1], pasajeroId: 6, pasajero: mockUsuarios[5], estado: 'CONFIRMADA', fechaReserva: enDias(-1) },
  { id: 4, viajeId: 3, viaje: mockViajes[2], pasajeroId: 2, pasajero: mockUsuarios[1], estado: 'PENDIENTE', fechaReserva: enDias(0) },
  { id: 5, viajeId: 8, viaje: mockViajes[7], pasajeroId: 2, pasajero: mockUsuarios[1], estado: 'COMPLETADA', fechaReserva: enDias(-3) },
  { id: 6, viajeId: 8, viaje: mockViajes[7], pasajeroId: 6, pasajero: mockUsuarios[5], estado: 'COMPLETADA', fechaReserva: enDias(-3) },
  { id: 7, viajeId: 9, viaje: mockViajes[8], pasajeroId: 4, pasajero: mockUsuarios[3], estado: 'COMPLETADA', fechaReserva: enDias(-6) },
  { id: 8, viajeId: 9, viaje: mockViajes[8], pasajeroId: 8, pasajero: mockUsuarios[7], estado: 'CANCELADA', fechaReserva: enDias(-6) },
  { id: 9, viajeId: 4, viaje: mockViajes[3], pasajeroId: 8, pasajero: mockUsuarios[7], estado: 'PENDIENTE', fechaReserva: enDias(0) },
  { id: 10, viajeId: 5, viaje: mockViajes[4], pasajeroId: 6, pasajero: mockUsuarios[5], estado: 'CONFIRMADA', fechaReserva: enDias(0) },
];

// ─── Chats y Mensajes ───────────────────────────────────────
export const mockChats = [
  { id: 1, viajeId: 1, viaje: mockViajes[0], participantes: [mockUsuarios[0], mockUsuarios[1]], ultimoMensaje: '¡Genial, nos vemos mañana a las 8!', fechaUltimoMensaje: new Date().toISOString() },
  { id: 2, viajeId: 2, viaje: mockViajes[1], participantes: [mockUsuarios[2], mockUsuarios[5]], ultimoMensaje: '¿Puedes recogerme en la parada del bus?', fechaUltimoMensaje: new Date(Date.now() - 3600000).toISOString() },
  { id: 3, viajeId: 8, viaje: mockViajes[7], participantes: [mockUsuarios[0], mockUsuarios[5]], ultimoMensaje: 'Gracias por el viaje, ¡muy cómodo!', fechaUltimoMensaje: new Date(Date.now() - 86400000).toISOString() },
];

export const mockMensajes = {
  1: [
    { id: 1, chatId: 1, usuarioId: 2, usuario: mockUsuarios[1], texto: 'Hola Carlos, ¿a qué hora exacta sales mañana?', fechaEnvio: new Date(Date.now() - 7200000).toISOString() },
    { id: 2, chatId: 1, usuarioId: 1, usuario: mockUsuarios[0], texto: 'Salgo a las 8:00 en punto desde Santa Justa. ¿Te queda bien?', fechaEnvio: new Date(Date.now() - 6800000).toISOString() },
    { id: 3, chatId: 1, usuarioId: 2, usuario: mockUsuarios[1], texto: 'Perfecto, yo estaré en la puerta principal.', fechaEnvio: new Date(Date.now() - 6500000).toISOString() },
    { id: 4, chatId: 1, usuarioId: 1, usuario: mockUsuarios[0], texto: '¡Genial, nos vemos mañana a las 8!', fechaEnvio: new Date(Date.now() - 6000000).toISOString() },
  ],
  2: [
    { id: 5, chatId: 2, usuarioId: 6, usuario: mockUsuarios[5], texto: 'Hola Alex, he reservado plaza en tu viaje del martes.', fechaEnvio: new Date(Date.now() - 14400000).toISOString() },
    { id: 6, chatId: 2, usuarioId: 3, usuario: mockUsuarios[2], texto: '¡Perfecto Ana! Te recojo en Triana.', fechaEnvio: new Date(Date.now() - 10800000).toISOString() },
    { id: 7, chatId: 2, usuarioId: 6, usuario: mockUsuarios[5], texto: '¿Puedes recogerme en la parada del bus?', fechaEnvio: new Date(Date.now() - 3600000).toISOString() },
  ],
  3: [
    { id: 8, chatId: 3, usuarioId: 6, usuario: mockUsuarios[5], texto: 'Gracias por el viaje, ¡muy cómodo!', fechaEnvio: new Date(Date.now() - 86400000).toISOString() },
    { id: 9, chatId: 3, usuarioId: 1, usuario: mockUsuarios[0], texto: '¡De nada! Fue un placer. ¡Hasta la próxima!', fechaEnvio: new Date(Date.now() - 82800000).toISOString() },
  ],
};

// ─── Valoraciones ───────────────────────────────────────────
export const mockValoraciones = [
  { id: 1, reservaId: 5, valoradoId: 1, valorado: mockUsuarios[0], valoradorId: 2, valorador: mockUsuarios[1], puntuacion: 5, comentario: 'Excelente conductor, muy puntual y el coche muy limpio. ¡Repetiré seguro!', fecha: enDias(-2) },
  { id: 2, reservaId: 6, valoradoId: 1, valorado: mockUsuarios[0], valoradorId: 6, valorador: mockUsuarios[5], puntuacion: 4, comentario: 'Buen viaje, aunque llegamos 5 minutos tarde. En general bien.', fecha: enDias(-2) },
  { id: 3, reservaId: 5, valoradoId: 2, valorado: mockUsuarios[1], valoradorId: 1, valorador: mockUsuarios[0], puntuacion: 5, comentario: 'María es muy buena compañera de viaje. Puntual y agradable.', fecha: enDias(-2) },
  { id: 4, reservaId: 7, valoradoId: 3, valorado: mockUsuarios[2], valoradorId: 4, valorador: mockUsuarios[3], puntuacion: 5, comentario: 'El mejor conductor que he tenido. Música genial y conduce muy seguro.', fecha: enDias(-4) },
  { id: 5, reservaId: 7, valoradoId: 4, valorado: mockUsuarios[3], valoradorId: 3, valorador: mockUsuarios[2], puntuacion: 5, comentario: 'Lucía siempre está lista a la hora. Top pasajera.', fecha: enDias(-4) },
  { id: 6, reservaId: 6, valoradoId: 6, valorado: mockUsuarios[5], valoradorId: 1, valorador: mockUsuarios[0], puntuacion: 4, comentario: 'Ana es puntual y simpática. Buen viaje juntos.', fecha: enDias(-2) },
];

// ─── Estadísticas (para Landing/Admin) ──────────────────────
export const mockEstadisticas = {
  usuariosActivos: 1247,
  viajesCompletados: 3892,
  co2Ahorrado: '12.4 t',
  dineroAhorrado: '28.500€',
  valoracionMedia: 4.7,
};
