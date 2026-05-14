import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Users, CheckCircle, XCircle, Clock, Loader2, MapPin, Calendar } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import { getReservasPorViaje, updateEstadoReserva } from '../services/reservas.service';
import { USE_MOCK, mockDelay, mockViajes } from '../services/mock-data';
import { getViajeById } from '../services/viajes.service';

export default function ReservasViaje() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [viaje, setViaje] = useState(null);
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const { showToast } = useToast();

  useEffect(() => {
    cargarDatos();
  }, [id]);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      let viajeData;
      if (USE_MOCK) {
        await mockDelay();
        viajeData = mockViajes.find(v => v.id === Number(id));
      } else {
        viajeData = await getViajeById(id);
      }
      setViaje(viajeData);
      
      const reservasData = await getReservasPorViaje(id);
      setReservas(reservasData);
    } catch {
      // handle
    } finally {
      setLoading(false);
    }
  };

  const handleEstado = async (idReserva, estado) => {
    setActionLoading(idReserva);
    try {
      await updateEstadoReserva(id, idReserva, estado);
      cargarDatos();
    } catch (err) {
      showToast(err?.response?.data?.error || 'Error al actualizar la reserva.');
    } finally {
      setActionLoading(null);
    }
  };

  const formatDate = (dateString) => {
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('es-ES', options);
  };

  if (loading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="animate-spin w-8 h-8 text-blue-600" /></div>;
  }

  const pendientes = reservas.filter(r => r.estadoReserva === 'PENDIENTE');
  const confirmadas = reservas.filter(r => r.estadoReserva === 'CONFIRMADA');
  const otras = reservas.filter(r => !['PENDIENTE', 'CONFIRMADA'].includes(r.estadoReserva));

  return (
    <div className="pb-12">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 font-semibold mb-6 transition-colors">
        <ArrowLeft size={18} />
        Volver a Mis Viajes
      </button>

      {viaje && (
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Reservas del viaje</h1>
          <div className="flex items-center gap-3 mt-3 text-slate-600 flex-wrap">
            <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-lg">
              <MapPin size={16} className="text-blue-500" />
              <span className="text-sm font-medium">{viaje.origen} → {viaje.destino}</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-lg">
              <Calendar size={16} className="text-blue-500" />
              <span className="text-sm font-medium">{formatDate(viaje.fechaSalida)}</span>
            </div>
            <Badge status={viaje.estadoViaje} />
          </div>
        </div>
      )}

      {reservas.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Sin reservas aún"
          description="Todavía nadie ha reservado plaza en este viaje."
        />
      ) : (
        <div className="space-y-8">
          {/* Pendientes */}
          {pendientes.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Clock size={18} className="text-amber-500" />
                Solicitudes pendientes ({pendientes.length})
              </h2>
              <div className="space-y-3">
                {pendientes.map(r => (
                  <Card key={r.id} className="p-5 flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-4">
                      <Avatar nombre={r.pasajero.nombre} size="md" />
                      <div>
                        <p className="font-bold text-slate-800">{r.pasajero.nombre}</p>
                        <p className="text-sm text-slate-500">@{r.pasajero.username} · Reservado el {formatDate(r.fechaReserva)}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleEstado(r.id, 'CONFIRMADA')}
                        disabled={actionLoading === r.id}
                        className="text-sm py-2 !bg-emerald-600 hover:!bg-emerald-700"
                      >
                        {actionLoading === r.id ? <Loader2 className="animate-spin w-4 h-4" /> : <><CheckCircle size={16} className="mr-1" /> Confirmar</>}
                      </Button>
                      <Button
                        variant="danger"
                        onClick={() => handleEstado(r.id, 'CANCELADA')}
                        disabled={actionLoading === r.id}
                        className="text-sm py-2"
                      >
                        <XCircle size={16} className="mr-1" /> Rechazar
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Confirmadas */}
          {confirmadas.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <CheckCircle size={18} className="text-emerald-500" />
                Confirmados ({confirmadas.length})
              </h2>
              <div className="space-y-3">
                {confirmadas.map(r => (
                  <Card key={r.id} className="p-5 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Avatar nombre={r.pasajero.nombre} size="md" />
                      <div>
                        <p className="font-bold text-slate-800">{r.pasajero.nombre}</p>
                        <p className="text-sm text-slate-500">@{r.pasajero.username}</p>
                      </div>
                    </div>
                    <Badge status="CONFIRMADA" />
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Otras (completadas, canceladas) */}
          {otras.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Users size={18} className="text-slate-400" />
                Historial ({otras.length})
              </h2>
              <div className="space-y-3">
                {otras.map(r => (
                  <Card key={r.id} className="p-5 flex items-center justify-between opacity-70">
                    <div className="flex items-center gap-4">
                      <Avatar nombre={r.pasajero.nombre} size="md" />
                      <div>
                        <p className="font-semibold text-slate-700">{r.pasajero.nombre}</p>
                        <p className="text-sm text-slate-500">@{r.pasajero.username}</p>
                      </div>
                    </div>
                    <Badge status={r.estadoReserva} />
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
