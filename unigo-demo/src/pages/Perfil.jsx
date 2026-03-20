import { useState, useEffect } from 'react';
import { getMiPerfil } from '../services/conductor.service';
import { Star, Shield, Car, Loader2 } from 'lucide-react';
import Card from '../components/ui/Card';

export default function PerfilConductor() {
  const [perfil, setPerfil] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getMiPerfil();
        setPerfil(data);
      } catch (err) {
        if (err.response?.status === 404) {
          setError('Aún no tienes perfil de conductor activo. Registra un vehículo primero.');
        } else {
          setError('Error cargando el perfil.');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (loading) return <div className="animate-pulse h-40 bg-slate-200 rounded-2xl w-full"></div>;
  if (error) return <Card className="p-8 text-center text-slate-600 font-medium">{error}</Card>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-3xl font-extrabold text-slate-900 mb-6">Mi Perfil</h1>
      
      <Card className="p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 text-emerald-100/50">
           <Shield size={120} />
        </div>
        <div className="relative z-10 flex items-center gap-6">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg">
            {perfil.nombre.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">{perfil.nombre}</h2>
            <p className="text-slate-500">@{perfil.username}</p>
            <div className="flex items-center gap-2 mt-3 bg-slate-100 inline-flex px-3 py-1.5 rounded-lg border border-slate-200">
               <Star className="text-yellow-500" size={18} fill="currentColor" />
               <span className="font-bold text-slate-700">{perfil.reputacion?.toFixed(1) || '5.0'}</span>
               <span className="text-sm text-slate-500 ml-1">Reputación</span>
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="font-bold text-lg text-slate-800 mb-4 flex items-center gap-2">
          <Car size={20} className="text-blue-500" />
          Vehículos Validados
        </h3>
        {perfil.vehiculos?.length > 0 ? (
          <ul className="divide-y divide-slate-100">
             {perfil.vehiculos.map(v => (
               <li key={v.id} className="py-3 flex justify-between">
                 <span className="font-medium text-slate-700">{v.marca} {v.modelo}</span>
                 <span className="text-slate-500 capitalize">{v.color}</span>
               </li>
             ))}
          </ul>
        ) : (
          <p className="text-slate-500 text-sm">No tienes vehículos registrados a tu nombre.</p>
        )}
      </Card>
    </div>
  );
}
