import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, Loader2, MapPin, Calendar, Users, Eye } from 'lucide-react';
import { USE_MOCK, mockDelay, mockViajes } from '../services/mock-data';
import { getMisViajes, createViaje, deleteViaje } from '../services/viajes.service';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';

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
      let data;
      if (USE_MOCK) {
        await mockDelay();
        // Simula viajes del conductor logueado (id=1)
        data = mockViajes.filter(v => v.conductorId === 1);
      } else {
        data = await getMisViajes();
      }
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
      if (USE_MOCK) {
        await mockDelay(600);
        const nuevoViaje = {
          id: mockViajes.length + 1,
          conductorId: 1,
          ...form,
          estadoViaje: 'DISPONIBLE',
        };
        mockViajes.push(nuevoViaje);
      } else {
        await createViaje(form);
      }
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
        if (USE_MOCK) {
          await mockDelay(300);
          const idx = mockViajes.findIndex(v => v.id === id);
          if (idx > -1) mockViajes[idx].estadoViaje = 'CANCELADO';
        } else {
          await deleteViaje(id);
        }
        cargarViajes();
      } catch (err) {
        alert('Error eliminando viaje');
      }
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  return (
    <div className="pb-12">
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[1, 2, 3].map(i => <div key={i} className="h-40 bg-slate-200 rounded-2xl"></div>)}
        </div>
      ) : viajes.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No has publicado viajes"
          description="Publica tu primer viaje y empieza a compartir ruta con otros estudiantes."
          action={<Button onClick={() => setIsFormOpen(true)} className="gap-2"><Plus size={18} /> Publicar Viaje</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {viajes.map((viaje) => (
             <Card key={viaje.id} className="group">
                <div className="bg-slate-50 p-4 border-b border-slate-100 flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-slate-800">{viaje.origen} → {viaje.destino}</h4>
                    <p className="text-sm text-slate-500 font-medium mt-1">{formatDate(viaje.fechaSalida)}{viaje.horaSalida ? ` · ${viaje.horaSalida}` : ''}</p>
                  </div>
                  <Badge status={viaje.estadoViaje} />
                </div>
                <div className="p-4 space-y-3">
                  <div className="flex gap-4 text-sm text-slate-600">
                    <span>Plazas: <b>{viaje.plazasDisponibles}</b></span>
                    <span>•</span>
                    <span>Precio: <b>{viaje.precioPorPlaza}€</b></span>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Link to={`/viaje/${viaje.id}/reservas`} className="flex-1">
                      <Button variant="secondary" className="w-full text-sm py-2 gap-1.5">
                        <Eye size={15} /> Reservas
                      </Button>
                    </Link>
                    <Link to={`/viaje/${viaje.id}`} className="flex-1">
                      <Button variant="outline" className="w-full text-sm py-2">
                        Ver Viaje
                      </Button>
                    </Link>
                    {viaje.estadoViaje === 'DISPONIBLE' && (
                      <button onClick={() => handleEliminar(viaje.id)} className="text-slate-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition">
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                </div>
             </Card>
           ))}
        </div>
      )}
    </div>
  );
}
