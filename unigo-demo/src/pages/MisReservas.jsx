import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, Clock, CheckCircle, History, MapPin, Calendar, Star, X as XIcon, Loader2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Tabs from '../components/ui/Tabs';
import Avatar from '../components/ui/Avatar';
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import StarRating from '../components/ui/StarRating';
import { getReservasPasajero, cancelarReserva } from '../services/reservas.service';
import { crearValoracion } from '../services/valoraciones.service';
import { useNotifications } from '../context/NotificationsContext';

export default function MisReservas() {
  const { markReservasSeen } = useNotifications();
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pendientes');

  // Modal de valoración
  const [showValorar, setShowValorar] = useState(false);
  const [valorandoReserva, setValorandoReserva] = useState(null);
  const [valoracion, setValoracion] = useState({ puntuacion: 5, comentario: '' });
  const [valorando, setValorando] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    cargarReservas();
    markReservasSeen();
  }, []);

  const cargarReservas = async () => {
    try {
      setLoading(true);
      const data = await getReservasPasajero();
      setReservas(data);
    } catch {
      // handle error
    } finally {
      setLoading(false);
    }
  };

  const handleCancelar = async (id) => {
    if (window.confirm('¿Seguro que quieres cancelar esta reserva?')) {
      try {
        await cancelarReserva(id);
        cargarReservas();
      } catch (err) {
        showToast(err?.response?.data?.error || 'Error al cancelar la reserva.');
      }
    }
  };

  const handleValorar = async () => {
    setValorando(true);
    try {
      await crearValoracion(valorandoReserva.id, valoracion.puntuacion, valoracion.comentario);
      setShowValorar(false);
      setValorandoReserva(null);
      setValoracion({ puntuacion: 5, comentario: '' });
      cargarReservas();
      showToast('¡Valoración enviada con éxito!', 'success');
    } catch (err) {
      showToast(err?.response?.data?.error || 'Error al enviar la valoración.');
    } finally {
      setValorando(false);
    }
  };

  const formatDate = (dateString) => {
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('es-ES', options);
  };

  // Considera "viaje hecho" cuando esta CONFIRMADA y o bien el viaje esta
  // COMPLETADO o ya ha pasado su fecha de salida.
  const isHecha = (r) => {
    if (r.estadoReserva !== 'CONFIRMADA') return false;
    if (r.viaje?.estadoViaje === 'COMPLETADO') return true;
    if (r.viaje?.fechaSalida && new Date(r.viaje.fechaSalida) < new Date(new Date().toDateString())) return true;
    return false;
  };

  const pendientes = reservas.filter(r => r.estadoReserva === 'PENDIENTE');
  const confirmadas = reservas.filter(r => r.estadoReserva === 'CONFIRMADA' && !isHecha(r));
  const historial = reservas.filter(r => r.estadoReserva === 'CANCELADA' || isHecha(r));

  const filteredReservas = activeTab === 'pendientes' ? pendientes : activeTab === 'confirmadas' ? confirmadas : historial;

  const tabs = [
    { id: 'pendientes', label: 'Pendientes', icon: <Clock size={16} />, count: pendientes.length },
    { id: 'confirmadas', label: 'Confirmadas', icon: <CheckCircle size={16} />, count: confirmadas.length },
    { id: 'historial', label: 'Historial', icon: <History size={16} />, count: historial.length },
  ];

  return (
    <div className="pb-12">
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Mis Reservas</h1>
        <p className="mt-2 text-slate-500 font-medium">Gestiona tus reservas como pasajero.</p>
      </div>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 animate-pulse">
          {[1, 2, 3].map(i => <div key={i} className="h-44 bg-slate-200 rounded-2xl"></div>)}
        </div>
      ) : filteredReservas.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title={activeTab === 'pendientes' ? 'Sin reservas pendientes' : activeTab === 'confirmadas' ? 'Sin reservas confirmadas' : 'Sin historial aún'}
          description="Cuando reserves plazas en viajes, aparecerán aquí."
          action={<Link to="/dashboard"><Button>Buscar Viajes</Button></Link>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredReservas.map(reserva => (
            <Card key={reserva.id} className="group">
              {/* Header */}
              <div className="bg-slate-50/80 px-5 py-4 border-b border-slate-100 flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="flex flex-col items-center pt-0.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-600"></div>
                    <div className="w-0.5 h-6 bg-slate-300 my-0.5"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 text-sm">{reserva.viaje?.origen}</p>
                    <p className="font-bold text-slate-800 text-sm mt-2">{reserva.viaje?.destino}</p>
                  </div>
                </div>
                <Badge status={reserva.estadoReserva} />
              </div>

              {/* Body */}
              <div className="p-5">
                <div className="flex items-center gap-4 text-sm text-slate-600 mb-4">
                  <div className="flex items-center gap-1.5">
                    <Calendar size={14} className="text-blue-500" />
                    <span>{formatDate(reserva.viaje?.fechaSalida)}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin size={14} className="text-blue-500" />
                    <span>{reserva.viaje?.precioPorPlaza?.toFixed(2)}€</span>
                  </div>
                </div>

                {/* Conductor */}
                {reserva.viaje?.conductor && (
                  <div className="flex items-center gap-3 bg-slate-50 rounded-xl p-3 mb-4">
                    <Avatar nombre={reserva.viaje.conductor.nombre} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-slate-800 truncate">{reserva.viaje.conductor.nombre}</p>
                      <p className="text-xs text-slate-500">Conductor</p>
                    </div>
                    <div className="flex items-center gap-1 text-sm font-semibold text-amber-600">
                      <Star size={14} fill="currentColor" />
                      {reserva.viaje.conductor.reputacion >= 0 ? reserva.viaje.conductor.reputacion.toFixed(1) : '—'}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2">
                  {(reserva.estadoReserva === 'PENDIENTE' || reserva.estadoReserva === 'CONFIRMADA') && !isHecha(reserva) && (
                    <Button variant="danger" className="flex-1 text-sm py-2" onClick={() => handleCancelar(reserva.id)}>
                      <XIcon size={16} className="mr-1" /> Cancelar
                    </Button>
                  )}
                  {isHecha(reserva) && !(reserva.valoracionNumerica > 0) && (
                    <Button className="flex-1 text-sm py-2 !bg-amber-500 hover:!bg-amber-600" onClick={() => { setValorandoReserva(reserva); setShowValorar(true); }}>
                      <Star size={16} className="mr-1" /> Valorar Viaje
                    </Button>
                  )}
                  <Link to={`/viaje/${reserva.viaje?.id}`} className="flex-1">
                    <Button variant="outline" className="w-full text-sm py-2">
                      Ver Viaje
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal de Valoración */}
      <Modal isOpen={showValorar} onClose={() => setShowValorar(false)} title="Valorar Viaje">
        {valorandoReserva && (
          <div className="space-y-5">
            <div className="bg-slate-50 rounded-xl p-4 text-center">
              <p className="text-sm text-slate-500">Viaje con</p>
              <p className="font-bold text-slate-800">{valorandoReserva.viaje?.conductor?.nombre}</p>
              <p className="text-sm text-slate-500 mt-1">{valorandoReserva.viaje?.origen} → {valorandoReserva.viaje?.destino}</p>
            </div>
            
            <div className="text-center">
              <p className="text-sm font-semibold text-slate-700 mb-2">¿Cómo fue tu experiencia?</p>
              <StarRating value={valoracion.puntuacion} onChange={(v) => setValoracion({...valoracion, puntuacion: v})} size={32} className="justify-center" />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Comentario (opcional)</label>
              <textarea
                className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                rows={3}
                placeholder="Cuenta tu experiencia..."
                value={valoracion.comentario}
                onChange={(e) => setValoracion({...valoracion, comentario: e.target.value})}
              />
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setShowValorar(false)} className="flex-1">Cancelar</Button>
              <Button onClick={handleValorar} disabled={valorando} className="flex-1">
                {valorando ? <Loader2 className="animate-spin w-5 h-5" /> : 'Enviar Valoración'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
