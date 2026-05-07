import api from './api';
import { USE_MOCK, mockDelay, mockChats, mockMensajes, mockUsuarios } from './mock-data';

// ─── Mock implementations ───────────────────────────────────
const mockService = {
  getMisChats: async () => {
    await mockDelay();
    return mockChats;
  },
  getMensajes: async (idChat) => {
    await mockDelay(300);
    return mockMensajes[idChat] || [];
  },
  enviarMensaje: async (idChat, texto) => {
    await mockDelay(200);
    const mensajes = mockMensajes[idChat] || [];
    const nuevoMensaje = {
      id: Date.now(),
      chatId: idChat,
      usuarioId: 2, // simula usuario logueado
      usuario: mockUsuarios[1],
      texto,
      fechaEnvio: new Date().toISOString(),
    };
    mensajes.push(nuevoMensaje);
    mockMensajes[idChat] = mensajes;

    // Actualizar último mensaje del chat
    const chat = mockChats.find(c => c.id === idChat);
    if (chat) {
      chat.ultimoMensaje = texto;
      chat.fechaUltimoMensaje = nuevoMensaje.fechaEnvio;
    }

    return nuevoMensaje;
  },
};

// ─── API implementations ────────────────────────────────────
//todo: Ver como integrar con WebSockets

export const getMisChats = async () => {
  if (USE_MOCK) return mockService.getMisChats();
  const response = await api.get('/user/chats');
  return response.data;
};

export const getMensajes = async (idChat) => {
  if (USE_MOCK) return mockService.getMensajes(idChat);
  const response = await api.get(`/user/chats/${idChat}/mensajes`);
  return response.data;
};

export const enviarMensaje = async (idChat, texto) => {
  if (USE_MOCK) return mockService.enviarMensaje(idChat, texto);
  const response = await api.post(`/user/chats/${idChat}/mensajes`, { texto });
  return response.data;
};
