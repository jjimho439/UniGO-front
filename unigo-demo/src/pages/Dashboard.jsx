import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { MapPin, Calendar, Clock, AlertCircle, CarFront, Users, SlidersHorizontal, X } from 'lucide-react';
import { USE_MOCK, mockDelay, mockViajes } from '../services/mock-data';

const fmtRep = (rep) => (typeof rep === 'number' && rep >= 0 ? rep.toFixed(1) : null);
import { getViajesDisponibles } from '../services/viajes.service';
import Badge from '../components/ui/Badge';
import Avatar from '../components/ui/Avatar';
import StarRating from '../components/ui/StarRating';

export default function Dashboard() {
  const [viajes, setViajes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtroDestino, setFiltroDestino] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filtroFecha, setFiltroFecha] = useState('');
  const [filtroPrecioMax, setFiltroPrecioMax] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    cargarViajes();
  }, []);

  const cargarViajes = async () => {
    try {
      setLoading(true);
      let data;
      if (USE_MOCK) {
        await mockDelay();
        data = mockViajes.filter(v => v.estadoViaje === 'DISPONIBLE');
      } else {
        data = await getViajesDisponibles();
      }
      setViajes(data);
    } catch (err) {
      setError('No se pudieron cargar los viajes. Verifica tu conexión.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('es-ES', options);
  };

  const viajesFiltrados = viajes.filter(v => {
    const matchText = v.destino.toLowerCase().includes(filtroDestino.toLowerCase()) || 
                      v.origen.toLowerCase().includes(filtroDestino.toLowerCase());
    const matchFecha = !filtroFecha || v.fechaSalida === filtroFecha;
    const matchPrecio = !filtroPrecioMax || v.precioPorPlaza <= parseFloat(filtroPrecioMax);
    return matchText && matchFecha && matchPrecio;
  });

  const clearFilters = () => {
    setFiltroDestino('');
    setFiltroFecha('');
    setFiltroPrecioMax('');
  };

  const hasActiveFilters = filtroDestino || filtroFecha || filtroPrecioMax;

  return (
    <div className="pb-12">
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">Viajes Disponibles</h1>
          <p className="mt-2 text-slate-500 font-medium">Encuentra y reserva tu próximo trayecto al campus.</p>
        </div>
      </div>

      {/* Search + Filters Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6 shadow-sm">
        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[160px]">
            <input
              type="text"
              placeholder="Buscar por ciudad o destino..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              value={filtroDestino}
              onChange={(e) => setFiltroDestino(e.target.value)}
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MapPin className="h-4 w-4 text-slate-400" />
            </div>
          </div>
          
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors ${
              showFilters || hasActiveFilters
                ? 'bg-blue-50 border-blue-200 text-blue-600'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <SlidersHorizontal size={16} />
            Filtros
            {hasActiveFilters && <span className="w-2 h-2 bg-blue-500 rounded-full"></span>}
          </button>
        </div>

        {/* Extended filters */}
        {showFilters && (
          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-[150px]">
              <label className="text-xs font-semibold text-slate-500 mb-1 block">Fecha</label>
              <input
                type="date"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={filtroFecha}
                onChange={(e) => setFiltroFecha(e.target.value)}
              />
            </div>
            <div className="flex-1 min-w-[150px]">
              <label className="text-xs font-semibold text-slate-500 mb-1 block">Precio máximo (€)</label>
              <input
                type="number"
                min="0"
                step="0.5"
                placeholder="Ej: 3.00"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={filtroPrecioMax}
                onChange={(e) => setFiltroPrecioMax(e.target.value)}
              />
            </div>
            {hasActiveFilters && (
              <button onClick={clearFilters} className="text-sm text-red-500 hover:text-red-600 font-semibold flex items-center gap-1 px-3 py-2">
                <X size={14} /> Limpiar
              </button>
            )}
          </div>
        )}
      </div>

      {/* Content Area */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
              <div className="bg-slate-100 h-24"></div>
              <div className="p-5 space-y-3">
                <div className="h-4 bg-slate-100 rounded w-3/4"></div>
                <div className="h-3 bg-slate-100 rounded w-1/2"></div>
                <div className="h-10 bg-slate-100 rounded-xl mt-4"></div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center text-red-600 flex flex-col items-center justify-center">
          <AlertCircle className="h-10 w-10 mb-2 opacity-80" />
          <p className="font-semibold">{error}</p>
          <button 
            onClick={cargarViajes}
            className="mt-4 bg-red-100 text-red-700 px-4 py-2 font-medium rounded-lg hover:bg-red-200 transition"
          >
            Reintentar
          </button>
        </div>
      ) : viajesFiltrados.length === 0 ? (
        <div className="bg-white border text-center border-slate-200 rounded-2xl p-12 flex flex-col items-center shadow-sm">
          <div className="bg-blue-50 text-blue-400 p-4 rounded-full mb-4">
            <CarFront size={40} />
          </div>
          <h3 className="text-xl font-bold text-slate-800">No se encontraron resultados</h3>
          <p className="text-slate-500 mt-2">Prueba a buscar otro destino u origen.</p>
          {hasActiveFilters && (
            <button onClick={clearFilters} className="mt-4 text-blue-600 font-semibold text-sm hover:underline">
              Limpiar filtros
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {viajesFiltrados.map((viaje) => (
            <Link
              key={viaje.id}
              to={`/viaje/${viaje.id}`}
              className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 group flex flex-col"
            >
              {/* Route header */}
              <div className="bg-gradient-to-r from-blue-50 to-emerald-50/50 p-5 border-b border-slate-100 flex items-start gap-4">
                <div className="flex flex-col items-center justify-center pt-1 shrink-0">
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-600"></div>
                  <div className="w-0.5 h-8 bg-slate-300 my-1"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-slate-900 font-bold text-sm truncate">{viaje.origen}</p>
                  <p className="text-slate-900 font-bold text-sm mt-3 truncate">{viaje.destino}</p>
                </div>
                <div className="text-right shrink-0">
                  <div className="bg-blue-100 text-blue-800 font-extrabold px-3 py-1 rounded-full text-sm">
                    {viaje.precioPorPlaza?.toFixed(2)}€
                  </div>
                </div>
              </div>
              
              {/* Details */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div className="flex items-center gap-3 text-sm font-medium text-slate-600 mb-4 flex-wrap">
                  <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100">
                    <Calendar size={14} className="text-blue-500" />
                    <span>{formatDate(viaje.fechaSalida)}</span>
                  </div>
                  {viaje.horaSalida && (
                    <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100">
                      <Clock size={14} className="text-blue-500" />
                      <span>{viaje.horaSalida}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100">
                    <Users size={14} className="text-blue-500" />
                    <span>{viaje.plazasDisponibles} plazas</span>
                  </div>
                </div>

                {/* Conductor */}
                {viaje.conductor && (
                  <div className="flex items-center gap-3 mb-4 pt-3 border-t border-slate-100">
                    <Avatar nombre={viaje.conductor.nombre} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-700 truncate">{viaje.conductor.nombre}</p>
                    </div>
                    <StarRating value={Math.round(Math.max(0, viaje.conductor?.reputacion ?? 0))} readonly size={14} />
                    {fmtRep(viaje.conductor?.reputacion) && (
                      <span className="text-xs font-bold text-slate-500">{fmtRep(viaje.conductor.reputacion)}</span>
                    )}
                  </div>
                )}
                
                <div className="w-full bg-slate-900 text-white font-bold py-3 px-4 rounded-xl text-center text-sm group-hover:bg-blue-600 transition-colors">
                  Ver Detalles
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
