import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  User, Star, Car, MapPin, Calendar, TrendingUp,
  Award, Route, CheckCircle, Clock, ChevronRight,
  Loader2, Plus, MessageCircle,
} from 'lucide-react';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import Tabs from '../components/ui/Tabs';
import EmptyState from '../components/ui/EmptyState';
import StarRating from '../components/ui/StarRating';
import { getMiPerfil } from '../services/perfil.service';

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

const formatDateShort = (d) =>
  d ? new Date(d).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) : '—';

function StatCard({ icon: Icon, color, label, value, sub }) {
  return (
    <Card className="p-5 flex items-center gap-4">
      <div className={`${color} p-3 rounded-xl shrink-0`}>
        <Icon size={22} />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-slate-500 font-medium truncate">{label}</p>
        <p className="text-2xl font-extrabold text-slate-900 leading-tight">{value}</p>
        {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </Card>
  );
}

function ReservaItem({ reserva }) {
  const viaje = reserva.viaje;
  const esRealizado = viaje?.estadoViaje === 'COMPLETADO' ||
    (viaje?.fechaSalida && new Date(viaje.fechaSalida) < new Date());

  return (
    <Link to={`/viaje/${viaje?.id}`} className="flex items-center gap-3 py-3 border-b border-slate-100 last:border-0 hover:bg-slate-50 -mx-5 px-5 transition-colors rounded-xl">
      <div className={`w-2 h-2 rounded-full shrink-0 ${
        reserva.estadoReserva === 'CONFIRMADA' ? 'bg-emerald-500' :
        reserva.estadoReserva === 'PENDIENTE' ? 'bg-amber-400' : 'bg-slate-300'
      }`} />
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm text-slate-800 truncate">
          {viaje?.origen} → {viaje?.destino}
        </p>
        <p className="text-xs text-slate-500">
          {formatDateShort(viaje?.fechaSalida)}
          {viaje?.conductor && ` · ${viaje.conductor.nombre}`}
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {esRealizado && reserva.valoracionNumerica > 0 && (
          <span className="flex items-center gap-0.5 text-xs text-amber-600 font-semibold">
            <Star size={11} fill="currentColor" />{reserva.valoracionNumerica}
          </span>
        )}
        <Badge status={reserva.estadoReserva} />
      </div>
    </Link>
  );
}

function ViajeItem({ viaje }) {
  const pendientes = (viaje.reservas || []).filter(r => r.estadoReserva === 'PENDIENTE').length;
  const confirmadas = (viaje.reservas || []).filter(r => r.estadoReserva === 'CONFIRMADA').length;

  return (
    <Link to={`/viaje/${viaje.id}/reservas`} className="flex items-center gap-3 py-3 border-b border-slate-100 last:border-0 hover:bg-slate-50 -mx-5 px-5 transition-colors rounded-xl">
      <div className={`w-2 h-2 rounded-full shrink-0 ${
        viaje.estadoViaje === 'DISPONIBLE' ? 'bg-blue-500' :
        viaje.estadoViaje === 'COMPLETADO' ? 'bg-emerald-500' : 'bg-slate-300'
      }`} />
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm text-slate-800 truncate">
          {viaje.origen} → {viaje.destino}
        </p>
        <p className="text-xs text-slate-500">
          {formatDateShort(viaje.fechaSalida)} · {viaje.precioPorPlaza?.toFixed(0)}€/plaza
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0 text-xs font-medium">
        {pendientes > 0 && (
          <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
            {pendientes} pend.
          </span>
        )}
        <span className="text-slate-400">{confirmadas} conf.</span>
        <Badge status={viaje.estadoViaje} />
      </div>
    </Link>
  );
}

export default function Perfil() {
  const [perfil, setPerfil] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('actividad');

  useEffect(() => {
    getMiPerfil()
      .then(setPerfil)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse pb-12">
        <div className="h-48 bg-slate-200 rounded-2xl" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="h-24 bg-slate-200 rounded-2xl" />)}
        </div>
        <div className="h-64 bg-slate-200 rounded-2xl" />
      </div>
    );
  }

  if (!perfil) {
    return (
      <Card className="p-10 text-center text-slate-500">
        No se pudo cargar el perfil.
      </Card>
    );
  }

  const reputacionValida = perfil.reputacion >= 0;

  const tabs = [
    { id: 'actividad', label: 'Actividad', icon: <Route size={15} /> },
    ...(perfil.esConductor ? [{ id: 'conductor', label: 'Como Conductor', icon: <Car size={15} /> }] : []),
  ];

  return (
    <div className="pb-12 max-w-4xl mx-auto space-y-6">

      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <Card className="relative overflow-hidden p-0">
        {/* fondo degradado */}
        <div className="h-24 bg-gradient-to-r from-blue-600 to-indigo-600" />

        <div className="px-6 pb-6">
          {/* Avatar solapado */}
          <div className="flex items-end justify-between -mt-12 mb-4">
            <div className="w-20 h-20 rounded-2xl bg-white shadow-lg border-4 border-white flex items-center justify-center text-blue-600 text-3xl font-extrabold">
              {perfil.nombre.charAt(0).toUpperCase()}
            </div>
            <div className="flex flex-wrap gap-2 mb-1">
              {perfil.esConductor && (
                <span className="flex items-center gap-1 text-xs font-bold bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
                  <Car size={12} /> Conductor
                </span>
              )}
              {perfil.esPasajero && (
                <span className="flex items-center gap-1 text-xs font-bold bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full">
                  <User size={12} /> Pasajero
                </span>
              )}
            </div>
          </div>

          <h1 className="text-2xl font-extrabold text-slate-900">{perfil.nombre}</h1>
          <p className="text-slate-500 text-sm font-medium">@{perfil.username}</p>
          <p className="text-slate-400 text-sm mt-0.5">{perfil.email}</p>

          {reputacionValida && (
            <div className="mt-3 inline-flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5">
              <StarRating value={Math.round(perfil.reputacion)} readonly size={14} />
              <span className="font-bold text-amber-700 text-sm">{perfil.reputacion.toFixed(1)}</span>
              <span className="text-amber-500 text-xs">({perfil.numValoracionesRecibidas} valoraciones)</span>
            </div>
          )}
        </div>
      </Card>

      {/* ── Stats ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard
          icon={CheckCircle}
          color="bg-emerald-100 text-emerald-600"
          label="Viajes realizados"
          value={perfil.totalViajesRealizados}
          sub="como pasajero"
        />
        <StatCard
          icon={Clock}
          color="bg-blue-100 text-blue-600"
          label="Reservas activas"
          value={perfil.totalViajesComoPasajero - perfil.totalViajesRealizados}
          sub="pendientes o confirmadas"
        />
        <StatCard
          icon={Route}
          color="bg-indigo-100 text-indigo-600"
          label="Viajes publicados"
          value={perfil.totalViajesComoConductor}
          sub="como conductor"
        />
        <StatCard
          icon={Award}
          color="bg-amber-100 text-amber-600"
          label="Valoraciones dadas"
          value={perfil.numValoracionesDadas}
          sub={`${perfil.numValoracionesRecibidas} recibidas`}
        />
      </div>

      {/* ── Tabs de contenido ─────────────────────────────────────────── */}
      <div>
        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

        {/* ── TAB: Actividad ──────────────────────────────────────────── */}
        {activeTab === 'actividad' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-2">

            {/* Reservas recientes */}
            <Card className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <MapPin size={16} className="text-blue-500" /> Mis reservas
                </h3>
                <Link to="/mis-reservas" className="text-xs text-blue-600 hover:underline flex items-center gap-0.5">
                  Ver todas <ChevronRight size={12} />
                </Link>
              </div>
              {perfil.ultimasReservas.length === 0 ? (
                <div className="py-6">
                  <EmptyState
                    icon={MapPin}
                    title="Sin reservas aún"
                    description="Reserva un viaje para verlo aquí."
                    action={
                      <Link to="/dashboard" className="text-sm text-blue-600 hover:underline">
                        Buscar viajes
                      </Link>
                    }
                  />
                </div>
              ) : (
                perfil.ultimasReservas.map(r => <ReservaItem key={r.id} reserva={r} />)
              )}
            </Card>

            {/* Viajes publicados recientes */}
            <Card className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <Route size={16} className="text-indigo-500" /> Mis viajes
                </h3>
                <Link to="/mis-viajes" className="text-xs text-blue-600 hover:underline flex items-center gap-0.5">
                  Ver todos <ChevronRight size={12} />
                </Link>
              </div>
              {perfil.ultimosViajes.length === 0 ? (
                <div className="py-6">
                  <EmptyState
                    icon={Route}
                    title={perfil.esConductor ? 'Sin viajes publicados' : 'No eres conductor aún'}
                    description={
                      perfil.esConductor
                        ? 'Publica un viaje desde "Mis Viajes".'
                        : 'Registra un vehículo para empezar a ofrecer viajes.'
                    }
                    action={
                      perfil.esConductor ? (
                        <Link to="/mis-viajes" className="text-sm text-blue-600 hover:underline">
                          Publicar viaje
                        </Link>
                      ) : (
                        <Link to="/vehiculos" className="text-sm text-blue-600 hover:underline flex items-center gap-1">
                          <Plus size={13} /> Registrar vehículo
                        </Link>
                      )
                    }
                  />
                </div>
              ) : (
                perfil.ultimosViajes.map(v => <ViajeItem key={v.id} viaje={v} />)
              )}
            </Card>
          </div>
        )}

        {/* ── TAB: Como Conductor ─────────────────────────────────────── */}
        {activeTab === 'conductor' && perfil.esConductor && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-2">

            {/* Vehículos */}
            <Card className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <Car size={16} className="text-blue-500" /> Mis vehículos
                </h3>
                <Link to="/vehiculos" className="text-xs text-blue-600 hover:underline flex items-center gap-0.5">
                  Gestionar <ChevronRight size={12} />
                </Link>
              </div>
              {perfil.conductor?.vehiculos?.length > 0 ? (
                <ul className="space-y-2">
                  {perfil.conductor.vehiculos.map(v => (
                    <li key={v.id} className="flex items-center gap-3 bg-slate-50 rounded-xl px-4 py-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Car size={16} className="text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-slate-800">
                          {v.marca} {v.modelo}
                        </p>
                        {v.color && <p className="text-xs text-slate-500 capitalize">{v.color}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  icon={Car}
                  title="Sin vehículos"
                  description="Añade un vehículo para empezar."
                  action={<Link to="/vehiculos" className="text-sm text-blue-600 hover:underline">Añadir vehículo</Link>}
                />
              )}
            </Card>

            {/* Reputación como conductor */}
            <Card className="p-5">
              <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-4">
                <TrendingUp size={16} className="text-amber-500" /> Reputación
              </h3>
              {reputacionValida ? (
                <div className="space-y-4">
                  <div className="text-center py-4">
                    <p className="text-5xl font-extrabold text-slate-900">
                      {perfil.reputacion.toFixed(1)}
                    </p>
                    <div className="flex justify-center mt-2">
                      <StarRating value={Math.round(perfil.reputacion)} readonly size={24} />
                    </div>
                    <p className="text-sm text-slate-500 mt-2">
                      Basado en {perfil.numValoracionesRecibidas}{' '}
                      {perfil.numValoracionesRecibidas === 1 ? 'valoración' : 'valoraciones'}
                    </p>
                  </div>
                  <Link
                    to="/valoraciones"
                    className="flex items-center justify-between w-full bg-slate-50 hover:bg-blue-50 rounded-xl px-4 py-3 transition-colors group"
                  >
                    <span className="text-sm font-semibold text-slate-700 group-hover:text-blue-700">
                      Ver todas las valoraciones
                    </span>
                    <ChevronRight size={16} className="text-slate-400 group-hover:text-blue-500" />
                  </Link>
                </div>
              ) : (
                <EmptyState
                  icon={Star}
                  title="Sin valoraciones aún"
                  description="Completa viajes para recibir valoraciones de tus pasajeros."
                />
              )}
            </Card>

            {/* Accesos rápidos conductor */}
            <Card className="p-5 md:col-span-2">
              <h3 className="font-bold text-slate-800 mb-4">Accesos rápidos</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { to: '/mis-viajes', icon: Route, label: 'Mis viajes', color: 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100' },
                  { to: '/chat', icon: MessageCircle, label: 'Chat con pasajeros', color: 'bg-blue-50 text-blue-700 hover:bg-blue-100' },
                  { to: '/valoraciones', icon: Star, label: 'Mis valoraciones', color: 'bg-amber-50 text-amber-700 hover:bg-amber-100' },
                ].map(({ to, icon: Icon, label, color }) => (
                  <Link
                    key={to}
                    to={to}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl font-semibold text-sm transition-colors ${color}`}
                  >
                    <Icon size={22} />
                    {label}
                  </Link>
                ))}
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* ── CTA para hacerse conductor ─────────────────────────────────── */}
      {!perfil.esConductor && (
        <Card className="p-6 border-dashed border-2 border-blue-200 bg-blue-50/40">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Car size={24} className="text-blue-600" />
              </div>
              <div>
                <p className="font-bold text-slate-800">¿Tienes coche?</p>
                <p className="text-sm text-slate-500">Regístralo y empieza a ofrecer viajes a otros estudiantes.</p>
              </div>
            </div>
            <Link
              to="/vehiculos"
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors flex items-center gap-2"
            >
              <Plus size={16} /> Registrar vehículo
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
}
