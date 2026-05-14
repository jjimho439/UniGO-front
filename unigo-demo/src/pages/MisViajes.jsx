import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, Loader2, MapPin, Calendar, Users, Eye, Car, Pencil, X, CheckCircle2, PlayCircle } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { USE_MOCK, mockDelay, mockViajes } from '../services/mock-data';
import { getMisViajes, createViaje, updateViaje, deleteViaje, cambiaEstadoViaje } from '../services/viajes.service';
import { getMisVehiculos } from '../services/vehiculo.service';
import { useNotifications } from '../context/NotificationsContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';

const BLANK_FORM = { origen: '', destino: '', fechaSalida: '', horaSalida: '', plazasDisponibles: 1, precioPorPlaza: 1.0, idVehiculo: '' };

function ViajeForm({ initial, vehiculos, onSubmit, loading, submitLabel }) {
  const [form, setForm] = useState(initial);
  const f = (key) => (e) => setForm(prev => ({ ...prev, [key]: e.target.value }));

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(form); }} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <Input required label="Origen" placeholder="Ej: Estación Santa Justa" value={form.origen} onChange={f('origen')} icon={MapPin} />
      <Input required label="Destino" placeholder="Ej: Campus Reina Mercedes" value={form.destino} onChange={f('destino')} icon={MapPin} />
      <Input required type="date" label="Fecha de Salida" value={form.fechaSalida} onChange={f('fechaSalida')} icon={Calendar} />
      <Input type="time" label="Hora de Salida" value={form.horaSalida} onChange={f('horaSalida')} />
      <div className="grid grid-cols-2 gap-4">
        <Input required type="number" min="1" max="10" label="Plazas" value={form.plazasDisponibles}
          onChange={e => setForm(prev => ({ ...prev, plazasDisponibles: parseInt(e.target.value) }))} icon={Users} />
        <Input required type="number" min="0" step="0.5" label="Precio (€)" value={form.precioPorPlaza}
          onChange={e => setForm(prev => ({ ...prev, precioPorPlaza: parseFloat(e.target.value) }))} />
      </div>
      {vehiculos.length > 0 && (
        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            <span className="flex items-center gap-1.5"><Car size={15} /> Vehículo</span>
          </label>
          <select
            value={form.idVehiculo}
            onChange={e => setForm(prev => ({ ...prev, idVehiculo: e.target.value }))}
            className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Sin especificar</option>
            {vehiculos.map(v => (
              <option key={v.id} value={v.id}>{v.marca} {v.modelo} · {v.color} · {v.matricula}</option>
            ))}
          </select>
        </div>
      )}
      <div className="sm:col-span-2 flex justify-end mt-2">
        <Button type="submit" disabled={loading} className="w-full sm:w-auto">
          {loading ? <Loader2 className="animate-spin w-5 h-5 mx-6" /> : submitLabel}
        </Button>
      </div>
    </form>
  );
}

export default function MisViajes() {
  const { markViajesSeen } = useNotifications();
  const { showToast } = useToast();
  const [viajes, setViajes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [vehiculos, setVehiculos] = useState([]);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editLoading, setEditLoading] = useState(false);

  const [arrancarLoading, setArrancarLoading] = useState(null);

  useEffect(() => {
    cargarViajes();
    markViajesSeen();
    getMisVehiculos().then(data => setVehiculos(Array.isArray(data) ? data : [])).catch(() => {});
  }, []);

  const cargarViajes = async () => {
    try {
      setLoading(true);
      let data;
      if (USE_MOCK) {
        await mockDelay();
        data = mockViajes.filter(v => v.conductorId === 1);
      } else {
        data = await getMisViajes();
      }
      setViajes(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err.response?.status === 404) setViajes([]);
    } finally {
      setLoading(false);
    }
  };

  const errMsg = (err, fallback) => err?.response?.data?.error || fallback;

  const handleCrear = async (form) => {
    setFormLoading(true);
    try {
      const payload = { ...form, idVehiculo: form.idVehiculo ? parseInt(form.idVehiculo) : null };
      await createViaje(payload);
      setIsFormOpen(false);
      cargarViajes();
    } catch (err) {
      showToast(errMsg(err, 'Error al guardar el viaje.'));
    } finally {
      setFormLoading(false);
    }
  };

  const handleEditar = async (form) => {
    setEditLoading(true);
    try {
      const payload = { ...form, id: editingId, idVehiculo: form.idVehiculo ? parseInt(form.idVehiculo) : null };
      await updateViaje(editingId, payload);
      setEditingId(null);
      cargarViajes();
    } catch (err) {
      showToast(errMsg(err, 'Error al actualizar el viaje.'));
    } finally {
      setEditLoading(false);
    }
  };

  const handleEliminar = async (id) => {
    if (!window.confirm('¿Eliminar este viaje y todas sus reservas?')) return;
    try {
      await deleteViaje(id);
      cargarViajes();
    } catch (err) {
      showToast(errMsg(err, 'Error al eliminar el viaje.'));
    }
  };

  const handleArrancar = async (id) => {
    if (!window.confirm('¿Finalizar este viaje? Se marcará como completado y los pasajeros confirmados podrán valorarte.')) return;
    setArrancarLoading(id);
    try {
      await cambiaEstadoViaje(id, 'COMPLETADO');
      cargarViajes();
      showToast('Viaje finalizado. ¡Los pasajeros ya pueden valorarte!', 'success');
    } catch (err) {
      showToast(errMsg(err, 'Error al cambiar el estado del viaje.'));
    } finally {
      setArrancarLoading(null);
    }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('es-ES', { weekday: 'short', month: 'short', day: 'numeric' });

  const initialForEdit = (v) => ({
    origen: v.origen,
    destino: v.destino,
    fechaSalida: v.fechaSalida,
    horaSalida: v.horaSalida || '',
    plazasDisponibles: v.plazasDisponibles,
    precioPorPlaza: v.precioPorPlaza,
    idVehiculo: v.vehiculo?.id ?? '',
  });

  return (
    <div className="pb-12">
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Mis Viajes Publicados</h1>
          <p className="text-slate-500">Gestiona los trayectos que ofreces como conductor.</p>
        </div>
        <Button onClick={() => { setIsFormOpen(!isFormOpen); setEditingId(null); }} className="gap-2">
          {isFormOpen ? <><X size={16} /> Cancelar</> : <><Plus size={18} /> Publicar Viaje</>}
        </Button>
      </div>

      {isFormOpen && (
        <Card className="mb-8 p-6 bg-slate-50 border-emerald-100">
          <h3 className="font-bold text-lg mb-4">Publicar Nuevo Trayecto</h3>
          <ViajeForm
            initial={BLANK_FORM}
            vehiculos={vehiculos}
            onSubmit={handleCrear}
            loading={formLoading}
            submitLabel="Publicar"
          />
        </Card>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[1, 2, 3].map(i => <div key={i} className="h-40 bg-slate-200 rounded-2xl" />)}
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
          {viajes.map((viaje) => {
            const pendienteCount = (viaje.reservas || []).filter(r => r.estadoReserva === 'PENDIENTE').length;
            return (
            <Card key={viaje.id} className={`group ${pendienteCount > 0 ? 'ring-2 ring-amber-400' : ''}`}>
              <div className="bg-slate-50 p-4 border-b border-slate-100 flex justify-between items-start gap-2">
                <div className="min-w-0">
                  <h4 className="font-bold text-slate-800 truncate">{viaje.origen} → {viaje.destino}</h4>
                  <p className="text-sm text-slate-500 font-medium mt-1">
                    {formatDate(viaje.fechaSalida)}{viaje.horaSalida ? ` · ${viaje.horaSalida}` : ''}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <Badge status={viaje.estadoViaje} />
                  {pendienteCount > 0 && (
                    <span className="text-xs font-bold bg-amber-100 text-amber-700 border border-amber-300 px-2 py-0.5 rounded-full">
                      {pendienteCount} pendiente{pendienteCount > 1 ? 's' : ''}
                    </span>
                  )}
                </div>
              </div>

              {/* Formulario de edición inline */}
              {editingId === viaje.id ? (
                <div className="p-4 bg-blue-50/40 border-b border-blue-100">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-bold text-blue-700 flex items-center gap-1.5"><Pencil size={14} /> Editando viaje</p>
                    <button onClick={() => setEditingId(null)} className="text-slate-400 hover:text-slate-600">
                      <X size={16} />
                    </button>
                  </div>
                  <ViajeForm
                    initial={initialForEdit(viaje)}
                    vehiculos={vehiculos}
                    onSubmit={handleEditar}
                    loading={editLoading}
                    submitLabel={<><CheckCircle2 size={15} /> Guardar cambios</>}
                  />
                </div>
              ) : (
                <div className="p-4 space-y-3">
                  <div className="flex gap-4 text-sm text-slate-600">
                    <span>Plazas: <b>{viaje.plazasDisponibles}</b></span>
                    <span>•</span>
                    <span>Precio: <b>{viaje.precioPorPlaza}€</b></span>
                  </div>
                  {viaje.vehiculo && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 bg-slate-100 rounded-lg px-2.5 py-1.5">
                      <Car size={13} />
                      <span>{viaje.vehiculo.marca} {viaje.vehiculo.modelo} · {viaje.vehiculo.matricula}</span>
                    </div>
                  )}
                  <div className="flex gap-2 pt-2 flex-wrap">
                    <Link to={`/viaje/${viaje.id}/reservas`} className="flex-1 min-w-[80px]">
                      <Button variant="secondary" className="w-full text-sm py-2 gap-1.5">
                        <Eye size={15} /> Reservas
                      </Button>
                    </Link>
                    <Link to={`/viaje/${viaje.id}`} className="flex-1 min-w-[80px]">
                      <Button variant="outline" className="w-full text-sm py-2">
                        Ver Viaje
                      </Button>
                    </Link>
                    {viaje.estadoViaje === 'DISPONIBLE' && (
                      <>
                        <button
                          onClick={() => handleArrancar(viaje.id)}
                          disabled={arrancarLoading === viaje.id}
                          className="text-slate-400 hover:text-emerald-600 p-2 rounded-lg hover:bg-emerald-50 transition disabled:opacity-50"
                          title="Finalizar viaje (activa las valoraciones de los pasajeros)"
                        >
                          {arrancarLoading === viaje.id
                            ? <Loader2 size={17} className="animate-spin" />
                            : <PlayCircle size={17} />}
                        </button>
                        <button
                          onClick={() => { setEditingId(viaje.id); setIsFormOpen(false); }}
                          className="text-slate-400 hover:text-blue-600 p-2 rounded-lg hover:bg-blue-50 transition"
                          title="Editar viaje"
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          onClick={() => handleEliminar(viaje.id)}
                          className="text-slate-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition"
                          title="Eliminar viaje"
                        >
                          <Trash2 size={17} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
