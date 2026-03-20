import { useState, useEffect } from 'react';
import { getMisViajes, createViaje, deleteViaje } from '../services/viajes.service';
import { Plus, Trash2, Loader2, MapPin, Calendar, Users } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';

export default function MisViajes() {
  const [viajes, setViajes] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState({ origen: '', destino: '', fechaSalida: '', plazasDisponibles: 1, precioPorPlaza: 1.0 });
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    cargarViajes();
  }, []);

  const cargarViajes = async () => {
    try {
      setLoading(true);
      const data = await getMisViajes();
      setViajes(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err.response?.status === 404) {
        setViajes([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCrear = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      await createViaje(form);
      setIsFormOpen(false);
      setForm({ origen: '', destino: '', fechaSalida: '', plazasDisponibles: 1, precioPorPlaza: 1.0 });
      cargarViajes();
    } catch (err) {
      alert('Error guardando viaje. Asegúrate de tener al menos un vehículo registrado.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleEliminar = async (id) => {
    if (window.confirm('¿Cancelar este viaje?')) {
      try {
        await deleteViaje(id);
        cargarViajes();
      } catch (err) {
        alert('Error eliminando viaje');
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Mis Viajes Publicados</h1>
          <p className="text-slate-500">Gestiona los trayectos que ofreces como conductor.</p>
        </div>
        <Button onClick={() => setIsFormOpen(!isFormOpen)} className="gap-2">
          {isFormOpen ? 'Cancelar' : <><Plus size={18} /> Publicar Viaje</>}
        </Button>
      </div>

      {isFormOpen && (
        <Card className="mb-8 p-6 bg-slate-50 border-emerald-100">
          <h3 className="font-bold text-lg mb-4">Publicar Nuevo Trayecto</h3>
          <form onSubmit={handleCrear} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input required label="Origen" placeholder="Ej: Estación" value={form.origen} onChange={e=>setForm({...form, origen: e.target.value})} icon={MapPin} />
            <Input required label="Destino" placeholder="Ej: Campus" value={form.destino} onChange={e=>setForm({...form, destino: e.target.value})} icon={MapPin} />
            <Input required type="date" label="Fecha de Salida" value={form.fechaSalida} onChange={e=>setForm({...form, fechaSalida: e.target.value})} icon={Calendar} />
            <div className="grid grid-cols-2 gap-4">
                <Input required type="number" min="1" max="10" label="Plazas" value={form.plazasDisponibles} onChange={e=>setForm({...form, plazasDisponibles: parseInt(e.target.value)})} icon={Users} />
                <Input required type="number" min="0" step="0.5" label="Precio (€)" value={form.precioPorPlaza} onChange={e=>setForm({...form, precioPorPlaza: parseFloat(e.target.value)})} />
            </div>
            <div className="sm:col-span-2 flex justify-end mt-2">
              <Button type="submit" disabled={formLoading} className="w-full sm:w-auto">
                {formLoading ? <Loader2 className="animate-spin w-5 h-5 mx-6" /> : 'Publicar'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {loading ? (
        <div className="animate-pulse h-32 bg-slate-200 rounded-2xl w-full"></div>
      ) : viajes.length === 0 ? (
        <div className="text-center p-12 bg-white rounded-2xl border border-slate-200">
          <MapPin size={48} className="mx-auto text-slate-300 mb-4" />
          <h3 className="text-xl font-bold text-slate-700">No has publicado viajes</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {viajes.map((viaje) => (
             <Card key={viaje.id} className="group">
                <div className="bg-slate-50 p-4 border-b border-slate-100 flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-slate-800">{viaje.origen} → {viaje.destino}</h4>
                    <p className="text-sm text-slate-500 font-medium">{viaje.fechaSalida}</p>
                  </div>
                  <span className={`px-2 py-1 text-xs font-bold rounded-full ${viaje.estadoViaje === 'DISPONIBLE' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                    {viaje.estadoViaje}
                  </span>
                </div>
                <div className="p-4 flex gap-4 text-sm justify-between">
                  <div className="text-slate-600">
                     <span>Plazas: <b>{viaje.plazasDisponibles}</b></span>
                     <span className="mx-2">•</span>
                     <span>Precio: <b>{viaje.precioPorPlaza}€</b></span>
                  </div>
                  <button onClick={() => handleEliminar(viaje.id)} className="text-red-500 hover:text-red-700">
                    <Trash2 size={18} />
                  </button>
                </div>
             </Card>
           ))}
        </div>
      )}
    </div>
  );
}
