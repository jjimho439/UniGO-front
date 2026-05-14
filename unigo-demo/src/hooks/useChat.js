import { useCallback, useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { getHistorialMensajes } from '../services/chat.service';

const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:8080/api/ws';

/**
 * Hook de chat por viaje sobre WebSocket+STOMP con autorizacion JWT.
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

    setCargando(true);
    setError(null);

    getHistorialMensajes(idViaje)
      .then((historial) => {
        setMensajes(Array.isArray(historial) ? historial : []);
      })
      .catch((err) => {
        setError(err?.response?.status === 403
          ? 'No tienes acceso a este chat.'
          : 'No se pudo cargar el historial del chat.');
        setMensajes([]);
      })
      .finally(() => {
        setCargando(false);
      });

    const cliente = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      connectHeaders: { Authorization: `Bearer ${tokenJWT}` },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    // Store the client in the ref BEFORE activating so onConnect can check
    // whether this specific instance is still the "current" one. React StrictMode
    // double-invokes effects: the first cleanup deactivates the first client and
    // sets stompClientRef.current to null; when that client's onConnect eventually
    // fires it is no longer the current client and we skip the subscribe safely.
    stompClientRef.current = cliente;

    cliente.onConnect = () => {
      if (stompClientRef.current !== cliente) return; // stale client from StrictMode
      setConectado(true);
      cliente.subscribe(`/topic/viaje/${idViaje}`, (frame) => {
        try {
          const nuevoMensaje = JSON.parse(frame.body);
          setMensajes((prev) => {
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
      if (stompClientRef.current !== cliente) return;
      console.error('[useChat] STOMP error.');
      console.error('  headers:', frame.headers);
      console.error('  body:', frame.body);
      const detalle = frame.headers?.message || frame.body || 'Error de conexion con el chat.';
      setError(`Error STOMP: ${detalle}`);
    };

    cliente.onWebSocketClose = () => {
      if (stompClientRef.current !== cliente) return;
      setConectado(false);
    };

    cliente.activate();

    return () => {
      // Mark this client as stale so any in-flight onConnect won't subscribe.
      if (stompClientRef.current === cliente) {
        stompClientRef.current = null;
        setConectado(false);
      }
      cliente.deactivate().catch(() => {});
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
    c.publish({
      destination: `/app/chat/viaje/${idViaje}`,
      body: JSON.stringify({ texto: limpio }),
    });
    return true;
  }, [idViaje]);

  return { mensajes, conectado, cargando, error, enviarMensaje };
};
