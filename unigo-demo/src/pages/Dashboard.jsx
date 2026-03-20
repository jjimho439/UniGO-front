import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, MapPin, Calendar, Clock, Navigation, AlertCircle, CarFront } from 'lucide-react';
import { getViajesDisponibles } from '../services/viajes.service';
import { logout } from '../services/auth.service';

export default function Dashboard() {
  const [viajes, setViajes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    cargarViajes();
  }, []);

  const cargarViajes = async () => {
    try {
      setLoading(true);
      const data = await getViajesDisponibles();
      setViajes(data);
    } catch (err) {
      setError('No se pudieron cargar los viajes. Verifica tu conexión.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const formatDate = (dateString) => {
    const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('es-ES', options);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-12">
      {/* Navbar Minimalista */}
      <nav className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="bg-blue-600 text-white p-1.5 rounded-lg">
                <Navigation size={22} strokeWidth={2.5} />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-slate-900">UniGo</span>
            </div>
            
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-red-600 bg-slate-100 hover:bg-red-50 px-4 py-2 rounded-xl transition-colors duration-200"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Cerrar Sesión</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Header/Title Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">Viajes Disponibles</h1>
          <p className="mt-2 text-slate-500 font-medium">Encuentra y reserva tu próximo trayecto al campus o a casa.</p>
        </div>

        {/* Content Area */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-slate-200 h-48 rounded-2xl"></div>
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
        ) : viajes.length === 0 ? (
          <div className="bg-white border text-center border-slate-200 rounded-2xl p-12 flex flex-col items-center shadow-sm">
            <div className="bg-blue-50 text-blue-400 p-4 rounded-full mb-4">
              <CarFront size={40} />
            </div>
            <h3 className="text-xl font-bold text-slate-800">No hay viajes disponibles</h3>
            <p className="text-slate-500 mt-2">Vuelve más tarde para ver si algún conductor ha publicado un nuevo trayecto.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {viajes.map((viaje) => (
              <div key={viaje.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow duration-300 group flex flex-col">
                <div className="bg-blue-50/50 p-5 border-b border-slate-100 flex items-start gap-4">
                  <div className="flex flex-col items-center justify-center pt-1">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-600"></div>
                    <div className="w-0.5 h-8 bg-dashed bg-slate-300 my-1"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
                  </div>
                  <div className="flex-1">
                    <p className="text-slate-900 font-bold">{viaje.origen}</p>
                    <p className="text-slate-900 font-bold mt-3">{viaje.destino}</p>
                  </div>
                  <div className="text-right">
                    <div className="bg-blue-100 text-blue-800 font-extrabold px-3 py-1 rounded-full text-sm">
                      {viaje.precioPorPlaza.toFixed(2)}€
                    </div>
                  </div>
                </div>
                
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div className="flex items-center gap-4 text-sm font-medium text-slate-600 mb-6">
                    <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100">
                      <Calendar size={16} className="text-blue-500" />
                      <span>{formatDate(viaje.fechaSalida)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100">
                      <Clock size={16} className="text-blue-500" />
                      <span>Plazas: {viaje.plazasDisponibles}</span>
                    </div>
                  </div>
                  
                  <button className="w-full bg-slate-900 text-white font-bold py-3 px-4 rounded-xl hover:bg-slate-800 transition-colors group-hover:bg-blue-600">
                    Reservar Plaza
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
