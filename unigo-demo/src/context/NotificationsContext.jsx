import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { getMisChats } from '../services/chat.service';
import { getReservasPasajero, getReservasConductor } from '../services/reservas.service';
import { useAuth } from './AuthContext';

const NotificationsContext = createContext(null);

const POLL_INTERVAL = 30_000;
const LS_CHAT_PREFIX = 'unigo_chat_seen_';
const LS_RESERVAS_KEY = 'unigo_reservas_seen';

// ─── helpers localStorage ────────────────────────────────────────────────────

function getChatSeenAt(idViaje) {
  const v = localStorage.getItem(`${LS_CHAT_PREFIX}${idViaje}`);
  return v ? new Date(v) : new Date(0);
}
function setChatSeenAt(idViaje, date = new Date()) {
  localStorage.setItem(`${LS_CHAT_PREFIX}${idViaje}`, date.toISOString());
}
function getSeenReservasMap() {
  try { return JSON.parse(localStorage.getItem(LS_RESERVAS_KEY) || '{}'); }
  catch { return {}; }
}
function setSeenReservasMap(map) {
  localStorage.setItem(LS_RESERVAS_KEY, JSON.stringify(map));
}

// ─── Provider ────────────────────────────────────────────────────────────────

export function NotificationsProvider({ children }) {
  const { isAuthenticated } = useAuth();

  const [chatBadge, setChatBadge] = useState(0);
  const [reservasBadge, setReservasBadge] = useState(0);
  const [viajesBadge, setViajesBadge] = useState(0);

  // null = desconocido, true/false = confirmado
  const isConductorRef = useRef(null);
  const timerRef = useRef(null);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) return;

    // ── Chat: mensajes nuevos ─────────────────────────────────────────────
    try {
      const chats = await getMisChats();
      const unseen = chats.filter((c) => {
        if (!c.ultimoMensajeFecha) return false;
        return new Date(c.ultimoMensajeFecha) > getChatSeenAt(c.idViaje);
      });
      setChatBadge(unseen.length);
    } catch { /* silencioso */ }

    // ── Mis Reservas (pasajero): estado cambió ────────────────────────────
    try {
      const reservas = await getReservasPasajero();
      const seen = getSeenReservasMap();
      const changed = reservas.filter((r) => {
        if (r.estadoReserva === 'PENDIENTE') return false;
        return seen[r.id] !== r.estadoReserva;
      });
      setReservasBadge(changed.length);
    } catch { /* silencioso */ }

    // ── Mis Viajes (conductor): reservas pendientes ───────────────────────
    // Solo si ya sabemos que el usuario ES conductor, o si aún no lo hemos comprobado.
    // Si la primera llamada falla con 404 (no es conductor), no volvemos a intentarlo.
    if (isConductorRef.current === false) return;

    try {
      const reservasConductor = await getReservasConductor();
      isConductorRef.current = true;
      const pendientes = reservasConductor.filter(
        (r) => r.estadoReserva === 'PENDIENTE'
      ).length;
      setViajesBadge(pendientes);
    } catch (err) {
      // 404 = no es conductor; cualquier otro error lo ignoramos igualmente
      isConductorRef.current = false;
      setViajesBadge(0);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      setChatBadge(0);
      setReservasBadge(0);
      setViajesBadge(0);
      isConductorRef.current = null;
      return;
    }
    refresh();
    timerRef.current = setInterval(refresh, POLL_INTERVAL);
    return () => clearInterval(timerRef.current);
  }, [isAuthenticated, refresh]);

  // ── mark-seen API ─────────────────────────────────────────────────────────

  const markChatSeen = useCallback((idViaje) => {
    setChatSeenAt(idViaje);
    setChatBadge((prev) => Math.max(0, prev - 1));
  }, []);

  const markReservasSeen = useCallback(async () => {
    try {
      const reservas = await getReservasPasajero();
      const map = {};
      reservas.forEach((r) => { map[r.id] = r.estadoReserva; });
      setSeenReservasMap(map);
      setReservasBadge(0);
    } catch { /* silencioso */ }
  }, []);

  const markViajesSeen = useCallback(() => {
    setViajesBadge(0);
  }, []);

  return (
    <NotificationsContext.Provider
      value={{ chatBadge, reservasBadge, viajesBadge, markChatSeen, markReservasSeen, markViajesSeen, refresh }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error('useNotifications debe usarse dentro de NotificationsProvider');
  return ctx;
}
