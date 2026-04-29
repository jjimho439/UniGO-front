import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Send, ArrowLeft, MessageCircle, MapPin } from 'lucide-react';
import Avatar from '../components/ui/Avatar';
import EmptyState from '../components/ui/EmptyState';
import { getMisChats, getMensajes, enviarMensaje } from '../services/chat.service';

export default function Chat() {
  const { id: chatIdParam } = useParams();
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(chatIdParam ? Number(chatIdParam) : null);
  const [mensajes, setMensajes] = useState([]);
  const [nuevoMensaje, setNuevoMensaje] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showSidebar, setShowSidebar] = useState(!chatIdParam);
  const messagesEndRef = useRef(null);

  // Simula el usuario logueado (id=2 en mock)
  const currentUserId = 2;

  useEffect(() => {
    cargarChats();
  }, []);

  useEffect(() => {
    if (activeChatId) {
      cargarMensajes(activeChatId);
      setShowSidebar(false);
    }
  }, [activeChatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensajes]);

  const cargarChats = async () => {
    try {
      setLoading(true);
      const data = await getMisChats();
      setChats(data);
      if (!activeChatId && data.length > 0) {
        setActiveChatId(data[0].id);
      }
    } catch {
      // handle
    } finally {
      setLoading(false);
    }
  };

  const cargarMensajes = async (chatId) => {
    try {
      const data = await getMensajes(chatId);
      setMensajes(data);
    } catch {
      // handle
    }
  };

  const handleEnviar = async (e) => {
    e.preventDefault();
    if (!nuevoMensaje.trim() || sending) return;
    setSending(true);
    try {
      await enviarMensaje(activeChatId, nuevoMensaje.trim());
      setNuevoMensaje('');
      await cargarMensajes(activeChatId);
      // refresh chat list to update last message
      const updatedChats = await getMisChats();
      setChats(updatedChats);
    } catch {
      // handle
    } finally {
      setSending(false);
    }
  };

  const formatTime = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  };

  const formatRelativeDate = (isoString) => {
    const now = new Date();
    const date = new Date(isoString);
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Ahora';
    if (diffMins < 60) return `Hace ${diffMins} min`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `Hace ${diffHours}h`;
    return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
  };

  const activeChat = chats.find(c => c.id === activeChatId);
  const otherParticipant = activeChat?.participantes?.find(p => p.id !== currentUserId) || activeChat?.participantes?.[0];

  return (
    <div className="pb-12">
      <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-6">Mensajes</h1>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex" style={{ height: 'calc(100vh - 220px)', minHeight: '500px' }}>
        {/* ── Sidebar ──────────────────────────────────────── */}
        <div className={`w-full md:w-80 lg:w-96 border-r border-slate-200 flex flex-col shrink-0 ${showSidebar ? 'block' : 'hidden md:flex'}`}>
          <div className="p-4 border-b border-slate-100">
            <h2 className="font-bold text-slate-800">Conversaciones</h2>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-4 space-y-3 animate-pulse">
                {[1, 2, 3].map(i => <div key={i} className="h-16 bg-slate-100 rounded-xl"></div>)}
              </div>
            ) : chats.length === 0 ? (
              <div className="p-6 text-center text-slate-500 text-sm">
                No tienes conversaciones activas
              </div>
            ) : (
              chats.map(chat => {
                const other = chat.participantes?.find(p => p.id !== currentUserId) || chat.participantes?.[0];
                const isActive = chat.id === activeChatId;
                return (
                  <button
                    key={chat.id}
                    onClick={() => setActiveChatId(chat.id)}
                    className={`w-full text-left p-4 flex items-center gap-3 hover:bg-slate-50 transition-colors border-b border-slate-50 ${isActive ? 'bg-blue-50/60 border-l-2 border-l-blue-500' : ''}`}
                  >
                    <Avatar nombre={other?.nombre || 'U'} size="md" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className={`font-semibold text-sm truncate ${isActive ? 'text-blue-900' : 'text-slate-800'}`}>{other?.nombre}</p>
                        <span className="text-xs text-slate-400 shrink-0 ml-2">{formatRelativeDate(chat.fechaUltimoMensaje)}</span>
                      </div>
                      <p className="text-xs text-slate-500 truncate mt-0.5">{chat.ultimoMensaje}</p>
                      <div className="flex items-center gap-1 text-xs text-slate-400 mt-1">
                        <MapPin size={10} />
                        <span className="truncate">{chat.viaje?.origen} → {chat.viaje?.destino}</span>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* ── Messages Panel ───────────────────────────────── */}
        <div className={`flex-1 flex flex-col ${!showSidebar ? 'flex' : 'hidden md:flex'}`}>
          {activeChatId && activeChat ? (
            <>
              {/* Header */}
              <div className="flex items-center gap-3 px-5 py-3.5 border-b border-slate-100 bg-white shrink-0">
                <button onClick={() => setShowSidebar(true)} className="md:hidden text-slate-500 hover:text-slate-800 mr-1">
                  <ArrowLeft size={20} />
                </button>
                <Avatar nombre={otherParticipant?.nombre || 'U'} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-slate-800">{otherParticipant?.nombre}</p>
                  <p className="text-xs text-slate-500 truncate">
                    {activeChat.viaje?.origen} → {activeChat.viaje?.destino}
                  </p>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-slate-50/50">
                {mensajes.map(msg => {
                  const isMe = msg.usuarioId === currentUserId;
                  return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div className={`flex items-end gap-2 max-w-[75%] ${isMe ? 'flex-row-reverse' : ''}`}>
                        {!isMe && <Avatar nombre={msg.usuario?.nombre || 'U'} size="sm" className="mb-1" />}
                        <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                          isMe
                            ? 'bg-blue-600 text-white rounded-br-md'
                            : 'bg-white text-slate-800 border border-slate-200 rounded-bl-md shadow-sm'
                        }`}>
                          <p>{msg.texto}</p>
                          <p className={`text-xs mt-1 ${isMe ? 'text-blue-200' : 'text-slate-400'}`}>{formatTime(msg.fechaEnvio)}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <form onSubmit={handleEnviar} className="p-4 border-t border-slate-100 bg-white flex items-center gap-3 shrink-0">
                <input
                  type="text"
                  value={nuevoMensaje}
                  onChange={(e) => setNuevoMensaje(e.target.value)}
                  placeholder="Escribe un mensaje..."
                  className="flex-1 bg-slate-100 border-0 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-400"
                />
                <button
                  type="submit"
                  disabled={!nuevoMensaje.trim() || sending}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white p-3 rounded-xl transition-colors shrink-0"
                >
                  <Send size={18} />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <EmptyState
                icon={MessageCircle}
                title="Selecciona una conversación"
                description="Elige un chat del panel izquierdo para empezar a conversar."
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
