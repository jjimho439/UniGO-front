import { useState, useEffect } from 'react';
import { Star, MessageSquare, TrendingUp, Award } from 'lucide-react';
import Card from '../components/ui/Card';
import Tabs from '../components/ui/Tabs';
import Avatar from '../components/ui/Avatar';
import StarRating from '../components/ui/StarRating';
import EmptyState from '../components/ui/EmptyState';
import { getValoracionesRecibidas, getValoracionesDadas } from '../services/valoraciones.service';

export default function Valoraciones() {
  const [recibidas, setRecibidas] = useState([]);
  const [dadas, setDadas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('recibidas');

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const [r, d] = await Promise.all([
        getValoracionesRecibidas(),
        getValoracionesDadas(),
      ]);
      setRecibidas(r);
      setDadas(d);
    } catch {
      // handle
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const mediaRecibidas = recibidas.length > 0
    ? (recibidas.reduce((acc, v) => acc + v.puntuacion, 0) / recibidas.length)
    : 0;

  const tabs = [
    { id: 'recibidas', label: 'Recibidas', icon: <Star size={16} />, count: recibidas.length },
    { id: 'dadas', label: 'Dadas', icon: <MessageSquare size={16} />, count: dadas.length },
  ];

  const valoraciones = activeTab === 'recibidas' ? recibidas : dadas;

  return (
    <div className="pb-12">
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Valoraciones</h1>
        <p className="mt-2 text-slate-500 font-medium">Tu reputación en la comunidad UniGo.</p>
      </div>

      {/* Summary Cards */}
      {!loading && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Card className="p-5 flex items-center gap-4">
            <div className="bg-amber-100 text-amber-600 p-3 rounded-xl">
              <TrendingUp size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Puntuación media</p>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-extrabold text-slate-900">{mediaRecibidas.toFixed(1)}</span>
                <StarRating value={Math.round(mediaRecibidas)} readonly size={16} />
              </div>
            </div>
          </Card>
          <Card className="p-5 flex items-center gap-4">
            <div className="bg-blue-100 text-blue-600 p-3 rounded-xl">
              <Star size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Valoraciones recibidas</p>
              <span className="text-2xl font-extrabold text-slate-900">{recibidas.length}</span>
            </div>
          </Card>
          <Card className="p-5 flex items-center gap-4">
            <div className="bg-emerald-100 text-emerald-600 p-3 rounded-xl">
              <Award size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Valoraciones dadas</p>
              <span className="text-2xl font-extrabold text-slate-900">{dadas.length}</span>
            </div>
          </Card>
        </div>
      )}

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2, 3].map(i => <div key={i} className="h-28 bg-slate-200 rounded-2xl"></div>)}
        </div>
      ) : valoraciones.length === 0 ? (
        <EmptyState
          icon={Star}
          title={activeTab === 'recibidas' ? 'Sin valoraciones recibidas' : 'No has valorado a nadie'}
          description="Las valoraciones aparecerán aquí tras completar viajes."
        />
      ) : (
        <div className="space-y-4">
          {valoraciones.map(v => (
            <Card key={`${v.idReserva}-${activeTab}`} className="p-5">
              <div className="flex items-start gap-4">
                <Avatar nombre={v.otroNombre || 'U'} size="md" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <p className="font-bold text-slate-800">{v.otroNombre}</p>
                      <p className="text-xs text-slate-500">
                        @{v.otroUsername}
                        {v.origen && v.destino && <span className="ml-2 text-slate-400">· {v.origen} → {v.destino}</span>}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StarRating value={v.puntuacion} readonly size={16} />
                      <span className="font-extrabold text-slate-700">{v.puntuacion}.0</span>
                    </div>
                  </div>
                  {v.comentario && (
                    <p className="mt-3 text-slate-600 text-sm leading-relaxed bg-slate-50 rounded-xl px-4 py-3 border border-slate-100">
                      "{v.comentario}"
                    </p>
                  )}
                  {v.fecha && <p className="text-xs text-slate-400 mt-2">{formatDate(v.fecha)}</p>}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
