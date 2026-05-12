import { useCallback, useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { getHistorialMensajes } from '../services/chat.service';

// URL completa del endpoint SockJS expuesto por Spring (registry.addEndpoint("/ws"))
// dentro del context-path "/api" definido en application.yml.
const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:8080/api/ws';

/**
 * Hook de chat por viaje sobre WebSocket+STOMP con autorizacion JWT.
 *
 * Carga el historial REST al montar, abre el socket, se suscribe al topic
 * /topic/viaje/{idViaje} y expone una funcion enviarMensaje() que publica
 * en /app/chat/viaje/{idViaje}.
 *
 * @param {number|string|null} idViaje  Id del viaje (chat). Si null, no hace nada.
 * @param {string|null} tokenJWT        Access token vigente (sin "Bearer ").
 */
export const useChat = (idViaje, tokenJWT) => {
  const [mensajes, setMensajes] = useState([]);
  const [conectado, setConectado] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const stompClientRef = useRef(null);

  useEffect(() => {
    if (!idViaje || !tokenJWT) {
      setMensajes([]);
      setConectado(false);
      return undefined;
    }

    let cancelled = false;
    setCargando(true);
    setError(null);

    // 1. Cargar historial REST antes de abrir el socket, para evitar el
    //    flicker de mensajes nuevos sobre lista vacia.
    getHistorialMensajes(idViaje)
      .then((historial) => {
        if (cancelled) return;
        setMensajes(Array.isArray(historial) ? historial : []);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err?.response?.status === 403
          ? 'No tienes acceso a este chat.'
          : 'No se pudo cargar el historial del chat.');
        setMensajes([]);
      })
      .finally(() => {
        if (!cancelled) setCargando(false);
      });

    // 2. Cliente STOMP sobre SockJS con JWT en cabeceras de CONNECT.
    const cliente = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      connectHeaders: { Authorization: `Bearer ${tokenJWT}` },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    cliente.onConnect = () => {
      if (cancelled) return;
      setConectado(true);
      cliente.subscribe(`/topic/viaje/${idViaje}`, (frame) => {
        try {
          const nuevoMensaje = JSON.parse(frame.body);
          setMensajes((prev) => {
            // Evita duplicar el mensaje si el backend lo persiste tan rapido
            // que ya estuviera en historial (caso de reconexion).
            if (nuevoMensaje?.id && prev.some((m) => m.id === nuevoMensaje.id)) {
              return prev;
            }
            return [...prev, nuevoMensaje];
          });
        } catch (e) {
          console.error('[useChat] mensaje malformado', e);
        }
      });
    };

    cliente.onStompError = (frame) => {
      // El cuerpo del frame ERROR de STOMP contiene la causa real (stacktrace
      // o mensaje de la excepcion lanzada por los interceptores del servidor).
      console.error('[useChat] STOMP error.');
      console.error('  headers:', frame.headers);
      console.error('  body:', frame.body);
      const detalle = frame.headers?.message || frame.body || 'Error de conexion con el chat.';
      setError(`Error STOMP: ${detalle}`);
    };

    cliente.onWebSocketClose = () => {
      setConectado(false);
    };

    cliente.activate();
    stompClientRef.current = cliente;

    return () => {
      cancelled = true;
      setConectado(false);
      const c = stompClientRef.current;
      if (c) {
        c.deactivate().catch(() => {});
      }
      stompClientRef.current = null;
    };
  }, [idViaje, tokenJWT]);

  const enviarMensaje = useCallback((texto) => {
    const limpio = (texto || '').trim();
    if (!limpio) return false;
    const c = stompClientRef.current;
    if (!c || !c.connected) {
      console.warn('[useChat] socket no conectado, mensaje descartado');
      return false;
    }
    // El backend (MensajeRequest) lee el campo "texto"; idRemitente e idViaje
    // los sobrescribe el servidor con la verdad del JWT y la URL del topic.
    c.publish({
      destination: `/app/chat/viaje/${idViaje}`,
      body: JSON.stringify({ texto: limpio }),
    });
    return true;
  }, [idViaje]);

  return { mensajes, conectado, cargando, error, enviarMensaje };
};
