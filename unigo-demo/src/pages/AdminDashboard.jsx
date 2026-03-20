import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, CarFront, LayoutDashboard, Trash2 } from 'lucide-react';
import { getAllViajes, getAllVehiculos, getAllPasajeros, getAllConductores, deleteViajeAdmin, updateViajeEstadoAdmin } from '../services/admin.service';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('viajes');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    cargarDatos();
  }, [activeTab]);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      setError('');
      let result = [];
      if (activeTab === 'viajes') result = await getAllViajes();
      if (activeTab === 'vehiculos') result = await getAllVehiculos();
      if (activeTab === 'pasajeros') result = await getAllPasajeros();
      if (activeTab === 'conductores') result = await getAllConductores();
      setData(Array.isArray(result) ? result : []);
    } catch (err) {
      setError('Error al cargar datos del sistema.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteViaje = async (id) => {
    if (window.confirm('¿Seguro que deseas eliminar este viaje globalmente?')) {
      try {
        await deleteViajeAdmin(id);
        cargarDatos();
      } catch (err) {
        alert('No se pudo eliminar el viaje');
      }
    }
  };

  const handleUpdateEstado = async (id, estado) => {
    try {
      await updateViajeEstadoAdmin(id, estado);
      cargarDatos(); // Recargar datos para ver el nuevo estado
    } catch (err) {
      alert('Hubo un error al cambiar el estado del viaje.');
    }
  };

  return (
    <div className="bg-slate-50 text-slate-800 font-sans pb-12">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">Panel de Control</h1>
          <p className="mt-2 text-slate-500 font-medium">Gestión integral del sistema (Usuarios, Vehículos, Viajes).</p>
        </div>

        {/* Tabs */}
        <div className="flex overflow-x-auto space-x-2 mb-8 bg-white p-2 rounded-2xl shadow-sm border border-slate-200">
          {[
            { id: 'viajes', label: 'Viajes', icon: <LayoutDashboard size={18} /> },
            { id: 'vehiculos', label: 'Vehículos', icon: <CarFront size={18} /> },
            { id: 'pasajeros', label: 'Pasajeros', icon: <Users size={18} /> },
            { id: 'conductores', label: 'Conductores', icon: <Users size={18} className="text-blue-500" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Data Container */}
        <div className="bg-white shadow-sm rounded-2xl border border-slate-200 overflow-hidden">
          {loading ? (
             <div className="p-8 text-center text-slate-500 font-medium animate-pulse">Cargando datos...</div>
           ) : error ? (
            <div className="p-8 text-center text-red-500 font-medium">{error}</div>
           ) : data.length === 0 ? (
             <div className="p-8 text-center text-slate-500 font-medium tracking-wide">
               No se encontraron registros de {activeTab} en la base de datos.
             </div>
           ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100/50 text-slate-500 text-sm border-b border-slate-200">
                    <th className="p-4 font-semibold w-16 text-center">ID</th>
                    {activeTab === 'viajes' && (
                      <>
                        <th className="p-4 font-semibold">Ruta (Origen - Destino)</th>
                        <th className="p-4 font-semibold">Fecha</th>
                        <th className="p-4 font-semibold">Estado</th>
                        <th className="p-4 font-semibold text-right">Acciones</th>
                      </>
                    )}
                    {activeTab === 'vehiculos' && (
                      <>
                        <th className="p-4 font-semibold">Marca/Modelo</th>
                        <th className="p-4 font-semibold">Color</th>
                      </>
                    )}
                    {(activeTab === 'pasajeros' || activeTab === 'conductores') && (
                      <>
                        <th className="p-4 font-semibold">Nombre</th>
                        <th className="p-4 font-semibold">Username</th>
                        {activeTab === 'conductores' && <th className="p-4 font-semibold">Reputación</th>}
                      </>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4 text-center text-slate-400 font-medium">#{item.id}</td>
                      
                      {activeTab === 'viajes' && (
                        <>
                          <td className="p-4 text-slate-800 font-semibold">{item.origen} → {item.destino}</td>
                          <td className="p-4 text-slate-600">{item.fechaSalida}</td>
                          <td className="p-4">
                            <select
                               value={item.estadoViaje}
                               onChange={(e) => handleUpdateEstado(item.id, e.target.value)}
                               className={`px-3 py-1.5 text-xs font-bold rounded-lg border-2 outline-none cursor-pointer hover:opacity-80 transition ${
                                 item.estadoViaje === 'DISPONIBLE' ? 'bg-emerald-100 text-emerald-700 border-emerald-200 focus:border-emerald-400' :
                                 item.estadoViaje === 'CANCELADO' ? 'bg-red-100 text-red-700 border-red-200 focus:border-red-400' :
                                 'bg-blue-100 text-blue-700 border-blue-200 focus:border-blue-400'
                               }`}
                            >
                               <option value="DISPONIBLE">DISPONIBLE</option>
                               <option value="COMPLETADO">COMPLETADO</option>
                               <option value="CANCELADO">CANCELADO</option>
                            </select>
                          </td>
                          <td className="p-4 text-right">
                             <button
                               onClick={() => handleDeleteViaje(item.id)}
                               className="text-red-500 hover:text-red-700 p-2 hover:bg-red-50 rounded-lg transition"
                               title="Eliminar Viaje"
                             >
                               <Trash2 size={18} />
                             </button>
                          </td>
                        </>
                      )}

                      {activeTab === 'vehiculos' && (
                        <>
                          <td className="p-4 text-slate-800 font-medium">{item.marca} {item.modelo}</td>
                          <td className="p-4 text-slate-600 capitalize">{item.color}</td>
                        </>
                      )}

                      {(activeTab === 'pasajeros' || activeTab === 'conductores') && (
                        <>
                          <td className="p-4 text-slate-800 font-medium">{item.nombre}</td>
                          <td className="p-4 text-slate-600">@{item.username}</td>
                          {activeTab === 'conductores' && (
                            <td className="p-4 font-bold text-blue-600">⭐ {item.reputacion?.toFixed(1) || '0.0'}</td>
                          )}
                        </>
                      )}
                      
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
           )}
        </div>
      </main>
    </div>
  );
}
