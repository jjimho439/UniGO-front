import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { MapPin, Calendar, Clock, Users, ArrowLeft, MessageCircle, Loader2, Navigation } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import StarRating from '../components/ui/StarRating';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import { USE_MOCK, mockDelay, mockViajes } from '../services/mock-data';
import { getViajeByIdPasajero, getReservasViaje } from '../services/viajes.service';
import { createReserva } from '../services/reservas.service';

// Fix Leaflet default marker icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const origenIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
});

const destinoIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
});

export default function DetalleViaje() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [viaje, setViaje] = useState(null);
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reservando, setReservando] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [reservaExito, setReservaExito] = useState(false);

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
        // todo: separar de getViajeById que es para el conductor del viaje, que debera cambiar el aspecto de la pantalla de detalles
        viajeData = await getViajeByIdPasajero(id);
      }
      setViaje(viajeData);
      
      const reservasData = await getReservasViaje(id);
      setReservas(reservasData);
    } catch {
      // handle error
    } finally {
      setLoading(false);
    }
  };

  const handleReservar = async () => {
    setReservando(true);
    try {
      await createReserva(Number(id));
      setReservaExito(true);
      setShowModal(false);
      cargarDatos();
    } catch {
      alert('Error al reservar plaza');
    } finally {
      setReservando(false);
    }
  };

  const formatDate = (dateString) => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('es-ES', options);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="animate-spin w-8 h-8 text-blue-600" />
      </div>
    );
  }

  if (!viaje) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold text-slate-700">Viaje no encontrado</h2>
        <Link to="/dashboard" className="text-blue-600 font-semibold mt-2 inline-block hover:underline">← Volver al dashboard</Link>
      </div>
    );
  }

  const pasajerosConfirmados = reservas.filter(r => r.estado === 'CONFIRMADA');
  const center = viaje.origenCoords || [37.3886, -5.9823];
  const hasCoords = viaje.origenCoords && viaje.destinoCoords;

  return (
    <div className="pb-12">
      {/* Back button */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 font-semibold mb-6 transition-colors">
        <ArrowLeft size={18} />
        Volver
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* ── Left Column: Map + Info ──────────────────────── */}
        <div className="lg:col-span-3 space-y-6">
          {/* Map */}
          {hasCoords && (
            <Card className="overflow-hidden">
              <div className="h-72 sm:h-80">
                <MapContainer
                  center={[
                    (viaje.origenCoords[0] + viaje.destinoCoords[0]) / 2,
                    (viaje.origenCoords[1] + viaje.destinoCoords[1]) / 2,
                  ]}
                  zoom={13}
                  scrollWheelZoom={false}
                  className="h-full w-full z-0"
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker position={viaje.origenCoords} icon={origenIcon}>
                    <Popup><b>Origen:</b> {viaje.origen}</Popup>
                  </Marker>
                  <Marker position={viaje.destinoCoords} icon={destinoIcon}>
                    <Popup><b>Destino:</b> {viaje.destino}</Popup>
                  </Marker>
                  <Polyline
                    positions={[viaje.origenCoords, viaje.destinoCoords]}
                    pathOptions={{ color: '#3b82f6', weight: 3, dashArray: '8, 8' }}
                  />
                </MapContainer>
              </div>
            </Card>
          )}

          {/* Route Details */}
          <Card className="p-6">
            <div className="flex items-start gap-4">
              <div className="flex flex-col items-center pt-1 shrink-0">
                <div className="w-3 h-3 rounded-full bg-blue-600 ring-4 ring-blue-100"></div>
                <div className="w-0.5 h-12 bg-slate-200 my-1"></div>
                <div className="w-3 h-3 rounded-full bg-emerald-500 ring-4 ring-emerald-100"></div>
              </div>
              <div className="flex-1 space-y-6">
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide">Origen</p>
                  <p className="text-lg font-bold text-slate-900">{viaje.origen}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide">Destino</p>
                  <p className="text-lg font-bold text-slate-900">{viaje.destino}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-100">
              <div className="flex items-center gap-2 text-slate-600">
                <Calendar size={18} className="text-blue-500" />
                <div>
                  <p className="text-xs text-slate-400">Fecha</p>
                  <p className="text-sm font-semibold">{formatDate(viaje.fechaSalida)}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Clock size={18} className="text-blue-500" />
                <div>
                  <p className="text-xs text-slate-400">Hora</p>
                  <p className="text-sm font-semibold">{viaje.horaSalida || '—'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Users size={18} className="text-blue-500" />
                <div>
                  <p className="text-xs text-slate-400">Plazas</p>
                  <p className="text-sm font-semibold">{viaje.plazasDisponibles} disponibles</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Navigation size={18} className="text-blue-500" />
                <div>
                  <p className="text-xs text-slate-400">Estado</p>
                  <Badge status={viaje.estadoViaje} />
                </div>
              </div>
            </div>
          </Card>

          {/* Pasajeros Confirmados */}
          {pasajerosConfirmados.length > 0 && (
            <Card className="p-6">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Users size={18} className="text-blue-500" />
                Pasajeros confirmados ({pasajerosConfirmados.length})
              </h3>
              <div className="space-y-3">
                {pasajerosConfirmados.map(r => (
                  <div key={r.id} className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar nombre={r.pasajero.nombre} size="sm" />
                      <div>
                        <p className="font-semibold text-slate-800 text-sm">{r.pasajero.nombre}</p>
                        <p className="text-xs text-slate-500">@{r.pasajero.username}</p>
                      </div>
                    </div>
                    <Badge status={r.estado} />
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* ── Right Column: Conductor + Reserva ────────────── */}
        <div className="lg:col-span-2 space-y-6">
          {/* Conductor Info */}
          {viaje.conductor && (
            <Card className="p-6">
              <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Conductor</h3>
              <div className="flex items-center gap-4">
                <Avatar nombre={viaje.conductor.nombre} size="lg" />
                <div>
                  <p className="text-lg font-bold text-slate-800">{viaje.conductor.nombre}</p>
                  <p className="text-sm text-slate-500">@{viaje.conductor.username}</p>
                  <div className="flex items-center gap-1 mt-2">
                    <StarRating value={Math.round(viaje.conductor.reputacion || 5)} readonly size={16} />
                    <span className="text-sm font-bold text-slate-600 ml-1">{viaje.conductor.reputacion?.toFixed(1) || '5.0'}</span>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Price Card */}
          <Card className="p-6 bg-gradient-to-br from-blue-50 to-white border-blue-100">
            <div className="text-center">
              <p className="text-sm text-slate-500 font-medium mb-1">Precio por plaza</p>
              <p className="text-4xl font-extrabold text-blue-600">{viaje.precioPorPlaza?.toFixed(2)}€</p>
            </div>
            
            {viaje.estadoViaje === 'DISPONIBLE' && viaje.plazasDisponibles > 0 && !reservaExito && (
              <Button onClick={() => setShowModal(true)} className="w-full mt-6 py-3.5 text-base">
                Reservar Plaza
              </Button>
            )}
            
            {reservaExito && (
              <div className="mt-6 bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
                <p className="text-emerald-700 font-bold">✓ ¡Reserva creada con éxito!</p>
                <p className="text-emerald-600 text-sm mt-1">El conductor revisará tu solicitud.</p>
                <Link to="/mis-reservas" className="inline-block mt-3 text-emerald-700 font-semibold text-sm hover:underline">Ver mis reservas →</Link>
              </div>
            )}
            
            {viaje.estadoViaje !== 'DISPONIBLE' && (
              <p className="mt-4 text-center text-slate-500 text-sm">Este viaje ya no acepta reservas.</p>
            )}
          </Card>

          {/* Chat CTA */}
          {viaje.conductor && (
            <Link
              to="/chat"
              className="flex items-center gap-3 bg-white border border-slate-200 rounded-2xl p-4 hover:bg-slate-50 hover:shadow-sm transition-all group"
            >
              <div className="bg-blue-100 text-blue-600 p-2.5 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <MessageCircle size={20} />
              </div>
              <div>
                <p className="font-semibold text-slate-800 text-sm">Contactar con el conductor</p>
                <p className="text-xs text-slate-500">Coordina los detalles del viaje</p>
              </div>
            </Link>
          )}
        </div>
      </div>

      {/* ── Modal Confirmación ─────────────────────────────── */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Confirmar Reserva">
        <div className="text-center">
          <div className="bg-blue-50 rounded-xl p-4 mb-4">
            <p className="font-bold text-slate-800">{viaje.origen}</p>
            <p className="text-slate-400 my-1">↓</p>
            <p className="font-bold text-slate-800">{viaje.destino}</p>
          </div>
          <p className="text-slate-600 mb-1">Fecha: <b>{formatDate(viaje.fechaSalida)}</b></p>
          <p className="text-2xl font-extrabold text-blue-600 my-4">{viaje.precioPorPlaza?.toFixed(2)}€</p>
          <p className="text-sm text-slate-500 mb-6">Se enviará una solicitud al conductor. Recibirás confirmación cuando acepte tu reserva.</p>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setShowModal(false)} className="flex-1">Cancelar</Button>
            <Button onClick={handleReservar} disabled={reservando} className="flex-1">
              {reservando ? <Loader2 className="animate-spin w-5 h-5" /> : 'Confirmar Reserva'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
