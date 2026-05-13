import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Loader2,
  MapPin,
  MessageCircle,
  Send,
  Users,
  WifiOff,
} from 'lucide-react';
import Avatar from '../components/ui/Avatar';
import EmptyState from '../components/ui/EmptyState';
import { getMisChats } from '../services/chat.service';
import { useChat } from '../hooks/useChat';
import { getUserId } from '../utils/jwt';
import { useNotifications } from '../context/NotificationsContext';

const formatTime = (iso) => {
  if (!iso) return '';
  const date = new Date(iso);
  return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
};

const formatRelativeDate = (iso) => {
  if (!iso) return '';
  const now = new Date();
  const date = new Date(iso);
  const diffMin = Math.floor((now - date) / 60000);
  if (diffMin < 1) return 'Ahora';
  if (diffMin < 60) return `Hace ${diffMin} min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `Hace ${diffH}h`;
  return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
};

const formatTripDate = (iso) => {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
};

export default function Chat() {
  const { id: idViajeParam } = useParams();
  const navigate = useNavigate();

  // Token + userId leidos UNA vez al montar; si cambian (re-login) la sesion
  // pasara por el ProtectedRoute, asi que aqui no hace falta reactivos.
  const token = useMemo(() => localStorage.getItem('accessToken'), []);
  const myUserId = useMemo(() => (token ? getUserId(token) : null), [token]);
  const { markChatSeen } = useNotifications();

  const [chats, setChats] = useState([]);
  const [chatsLoading, setChatsLoading] = useState(true);
  const [chatsError, setChatsError] = useState(null);
  const [activeIdViaje, setActiveIdViaje] = useState(idViajeParam ? Number(idViajeParam) : null);
  const [showSidebar, setShowSidebar] = useState(!idViajeParam);
  const [nuevoMensaje, setNuevoMensaje] = useState('');
  const messagesEndRef = useRef(null);

  // Carga inicial de la lista de chats
  useEffect(() => {
    let cancelled = false;
    setChatsLoading(true);
    getMisChats()
      .then((data) => {
        if (cancelled) return;
        const arr = Array.isArray(data) ? data : [];
        setChats(arr);
        // Si entramos sin param y hay chats, selecciona el primero (ya viene
        // ordenado por ultima actividad).
        if (!idViajeParam && arr.length > 0) {
          setActiveIdViaje(arr[0].idViaje);
        }
      })
      .catch(() => {
        if (!cancelled) setChatsError('No se pudieron cargar tus chats.');
      })
      .finally(() => {
        if (!cancelled) setChatsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [idViajeParam]);

  // Sincroniza el chat activo cuando cambia la URL (acceso directo o navegación)
  useEffect(() => {
    if (idViajeParam) {
      const id = Number(idViajeParam);
      setActiveIdViaje(id);
      setShowSidebar(false);
      markChatSeen(id);
    }
  }, [idViajeParam, markChatSeen]);

  // Hook que abre WS, carga historial y reenvia
  const { mensajes, conectado, cargando, error: chatError, enviarMensaje } = useChat(activeIdViaje, token);

  // Autoscroll al fondo cuando llegan mensajes nuevos
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensajes]);

  const activeChat = chats.find((c) => c.idViaje === activeIdViaje);

  const handleSelectChat = (idViaje) => {
    setActiveIdViaje(idViaje);
    setShowSidebar(false);
    markChatSeen(idViaje);
    navigate(`/chat/${idViaje}`, { replace: true });
  };

  const handleEnviar = (e) => {
    e.preventDefault();
    const ok = enviarMensaje(nuevoMensaje);
    if (ok) setNuevoMensaje('');
  };

  return (
    <div className="pb-6 sm:pb-12">
      {/* Título: oculto en móvil cuando hay chat activo para no desperdiciar espacio */}
      <h1 className={`text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-4 sm:mb-6 ${!showSidebar ? 'hidden md:block' : ''}`}>
        Mensajes
      </h1>

      <div
        className={`bg-white flex
          ${!showSidebar
            ? 'fixed top-16 left-0 right-0 bottom-0 z-10 md:static md:inset-auto md:z-auto md:rounded-2xl md:border md:border-slate-200 md:shadow-sm md:overflow-hidden'
            : 'rounded-2xl border border-slate-200 shadow-sm overflow-hidden'
          }`}
        style={showSidebar ? { height: 'calc(100dvh - 220px)', minHeight: '460px' } : { minHeight: '460px' }}
      >
        {/* ── Sidebar (lista de chats) ─────────────────────── */}
        <div
          className={`w-full md:w-80 lg:w-96 border-r border-slate-200 flex-col min-h-0 shrink-0 ${
            showSidebar ? 'flex' : 'hidden md:flex'
          }`}
        >
          <div className="p-4 border-b border-slate-100">
            <h2 className="font-bold text-slate-800">Conversaciones</h2>
          </div>

          <div className="flex-1 overflow-y-auto">
            {chatsLoading ? (
              <div className="p-4 space-y-3 animate-pulse">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 bg-slate-100 rounded-xl"></div>
                ))}
              </div>
            ) : chatsError ? (
              <div className="p-6 text-center text-red-500 text-sm font-medium">{chatsError}</div>
            ) : chats.length === 0 ? (
              <div className="p-6 text-center text-slate-500 text-sm">
                No tienes conversaciones activas. Reserva un viaje o publica uno para empezar a chatear.
              </div>
            ) : (
              chats.map((chat) => {
                const isActive = chat.idViaje === activeIdViaje;
                const titulo = chat.soyConductor
                  ? `Tu viaje a ${chat.destino}`
                  : `Viaje con ${chat.conductor?.nombre || 'conductor'}`;
                return (
                  <button
                    key={chat.idViaje}
                    onClick={() => handleSelectChat(chat.idViaje)}
                    className={`w-full text-left p-4 flex items-center gap-3 hover:bg-slate-50 transition-colors border-b border-slate-50 ${
                      isActive ? 'bg-blue-50/60 border-l-2 border-l-blue-500' : ''
                    }`}
                  >
                    <Avatar nombre={chat.conductor?.nombre || 'V'} size="md" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className={`font-semibold text-sm truncate ${isActive ? 'text-blue-900' : 'text-slate-800'}`}>
                          {titulo}
                        </p>
                        <span className="text-xs text-slate-400 shrink-0 ml-2">
                          {chat.ultimoMensajeFecha
                            ? formatRelativeDate(chat.ultimoMensajeFecha)
                            : formatTripDate(chat.fechaSalida)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {chat.ultimoMensajeTexto || 'Aun no hay mensajes'}
                      </p>
                      <div className="flex items-center gap-1 text-xs text-slate-400 mt-1">
                        <MapPin size={10} />
                        <span className="truncate">
                          {chat.origen} → {chat.destino}
                        </span>
                        <span className="mx-1">·</span>
                        <Users size={10} />
                        <span>{chat.participantesCount}</span>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* ── Panel de mensajes ────────────────────────────── */}
        <div className={`flex-1 flex-col min-h-0 ${!showSidebar ? 'flex' : 'hidden md:flex'}`}>
          {activeIdViaje && activeChat ? (
            <>
              {/* Header */}
              <div className="flex items-center gap-3 px-5 py-3.5 border-b border-slate-100 bg-white shrink-0">
                <button
                  onClick={() => setShowSidebar(true)}
                  className="md:hidden text-slate-500 hover:text-slate-800 mr-1"
                  aria-label="Volver a la lista"
                >
                  <ArrowLeft size={20} />
                </button>
                <Avatar nombre={activeChat.conductor?.nombre || 'V'} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-slate-800 truncate">
                    {activeChat.soyConductor
                      ? `Tu viaje a ${activeChat.destino}`
                      : `Viaje con ${activeChat.conductor?.nombre || 'conductor'}`}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {activeChat.origen} → {activeChat.destino} · {activeChat.participantesCount} participantes
                  </p>
                </div>
                <div
                  className={`flex items-center gap-1 text-xs font-medium ${
                    conectado ? 'text-emerald-600' : 'text-amber-600'
                  }`}
                  title={conectado ? 'Conectado en tiempo real' : 'Sin conexion en tiempo real'}
                >
                  {conectado ? (
                    <>
                      <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                      <span className="hidden sm:inline">En vivo</span>
                    </>
                  ) : (
                    <>
                      <WifiOff size={12} />
                      <span className="hidden sm:inline">Conectando…</span>
                    </>
                  )}
                </div>
              </div>

              {/* Mensajes */}
              <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-3 bg-slate-50/50">
                {cargando ? (
                  <div className="flex items-center justify-center h-full text-slate-400">
                    <Loader2 className="animate-spin w-6 h-6" />
                  </div>
                ) : chatError ? (
                  <div className="text-center text-red-500 font-medium mt-8">{chatError}</div>
                ) : mensajes.length === 0 ? (
                  <div className="text-center text-slate-400 text-sm mt-8">
                    Aun no hay mensajes. ¡Saluda al grupo del viaje!
                  </div>
                ) : (
                  mensajes.map((msg) => {
                    const isMe = msg.idRemitente === myUserId;
                    return (
                      <div key={msg.id ?? `${msg.idRemitente}-${msg.fechaEnvio}`} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div className={`flex items-end gap-2 max-w-[88%] sm:max-w-[75%] ${isMe ? 'flex-row-reverse' : ''}`}>
                          <div
                            className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                              isMe
                                ? 'bg-blue-600 text-white rounded-br-md'
                                : 'bg-white text-slate-800 border border-slate-200 rounded-bl-md shadow-sm'
                            }`}
                          >
                            <p className="whitespace-pre-wrap break-words">{msg.texto}</p>
                            <p className={`text-xs mt-1 text-right ${isMe ? 'text-blue-200' : 'text-slate-400'}`}>
                              {formatTime(msg.fechaEnvio)}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <form
                onSubmit={handleEnviar}
                className="px-3 sm:px-4 pt-3 sm:pt-4 border-t border-slate-100 bg-white flex items-center gap-2 sm:gap-3 shrink-0"
                style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
              >
                <input
                  type="text"
                  value={nuevoMensaje}
                  onChange={(e) => setNuevoMensaje(e.target.value)}
                  placeholder={conectado ? 'Escribe un mensaje…' : 'Conectando al chat…'}
                  disabled={!conectado}
                  maxLength={500}
                  className="flex-1 bg-slate-100 border-0 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-400 disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={!nuevoMensaje.trim() || !conectado}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white p-3 rounded-xl transition-colors shrink-0"
                  aria-label="Enviar"
                >
                  <Send size={18} />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <EmptyState
                icon={MessageCircle}
                title={chatsLoading ? 'Cargando conversaciones' : 'Selecciona una conversacion'}
                description={
                  chatsLoading
                    ? ''
                    : 'Elige un chat del panel izquierdo para empezar a coordinar el viaje.'
                }
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
