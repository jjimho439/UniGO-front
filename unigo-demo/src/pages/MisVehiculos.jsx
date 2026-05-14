import { useState, useEffect } from 'react';
import { getMisVehiculos, createVehiculo, updateVehiculo, deleteVehiculo } from '../services/vehiculo.service';
import { CarFront, Plus, Trash2, Loader2, AlertCircle, Pencil, X, CheckCircle2, Hash } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';

const BLANK = { id: '', marca: '', modelo: '', color: '', matricula: '' };

export default function MisVehiculos() {
  const [vehiculos, setVehiculos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState(BLANK);
  const [formLoading, setFormLoading] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(BLANK);
  const [editLoading, setEditLoading] = useState(false);

  useEffect(() => { cargarVehiculos(); }, []);

  const cargarVehiculos = async () => {
    try {
      setLoading(true);
      const data = await getMisVehiculos();
      setVehiculos(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err.response?.status === 404) {
        setVehiculos([]);
      } else {
        setError('Error al cargar la lista de vehículos.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCrear = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      await createVehiculo(form);
      setIsFormOpen(false);
      setForm(BLANK);
      cargarVehiculos();
    } catch (err) {
      showToast(err?.response?.data?.error || 'Error al guardar el vehículo.');
    } finally {
      setFormLoading(false);
    }
  };

  const startEdit = (v) => {
    setEditingId(v.id);
    setEditForm({ id: v.id, marca: v.marca, modelo: v.modelo, color: v.color || '', matricula: v.matricula });
    setIsFormOpen(false);
  };

  const handleEditar = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    try {
      await updateVehiculo(editingId, editForm);
      setEditingId(null);
      cargarVehiculos();
    } catch (err) {
      showToast(err?.response?.data?.error || 'Error al actualizar el vehículo.');
    } finally {
      setEditLoading(false);
    }
  };

  const handleEliminar = async (id) => {
    if (!window.confirm('¿Seguro de eliminar este vehículo?')) return;
    try {
      await deleteVehiculo(id);
      cargarVehiculos();
    } catch (err) {
      showToast(err?.response?.data?.error || 'Error al eliminar el vehículo.');
    }
  };

  const { showToast } = useToast();
  const f = (setter, key) => (e) => setter(prev => ({ ...prev, [key]: e.target.value }));

  return (
    <div className="pb-12">
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Mis Vehículos</h1>
          <p className="text-slate-500">Administra los coches con los que publicarás viajes.</p>
        </div>
        <Button onClick={() => { setIsFormOpen(!isFormOpen); setEditingId(null); }} className="gap-2">
          {isFormOpen ? <><X size={16} /> Cancelar</> : <><Plus size={18} /> Nuevo Vehículo</>}
        </Button>
      </div>

      {isFormOpen && (
        <Card className="mb-8 p-6 bg-slate-50 border-blue-100">
          <h3 className="font-bold text-lg mb-4">Añadir Nuevo Vehículo</h3>
          <form onSubmit={handleCrear} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input required label="Marca" placeholder="Ej: Toyota" value={form.marca} onChange={f(setForm, 'marca')} />
            <Input required label="Modelo" placeholder="Ej: Yaris" value={form.modelo} onChange={f(setForm, 'modelo')} />
            <Input required label="Color" placeholder="Ej: Gris" value={form.color} onChange={f(setForm, 'color')} />
            <Input required label="Matrícula" placeholder="Ej: 1234XXX" value={form.matricula} onChange={f(setForm, 'matricula')} icon={Hash} />
            <div className="sm:col-span-2 flex justify-end mt-2">
              <Button type="submit" disabled={formLoading} className="w-full sm:w-auto">
                {formLoading ? <Loader2 className="animate-spin w-5 h-5 mx-6" /> : 'Guardar Vehículo'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {loading ? (
        <div className="animate-pulse grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2].map(i => <div key={i} className="rounded-2xl bg-slate-200 h-32" />)}
        </div>
      ) : error ? (
        <div className="text-red-500 bg-red-50 p-4 rounded-xl flex items-center gap-2"><AlertCircle /> {error}</div>
      ) : vehiculos.length === 0 ? (
        <div className="text-center p-12 bg-white rounded-2xl border border-slate-200">
          <CarFront size={48} className="mx-auto text-slate-300 mb-4" />
          <h3 className="text-xl font-bold text-slate-700">Sin vehículos registrados</h3>
          <p className="text-slate-500 mt-1">Añade tu primer vehículo para poder publicar viajes.</p>
          <Button onClick={() => setIsFormOpen(true)} className="mt-4 gap-2"><Plus size={16} /> Añadir Vehículo</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {vehiculos.map(v => (
            <Card key={v.id} className="overflow-hidden">
              {editingId === v.id ? (
                <div className="p-5 bg-blue-50/40">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-bold text-blue-700 flex items-center gap-1.5"><Pencil size={14} /> Editando vehículo</p>
                    <button onClick={() => setEditingId(null)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
                  </div>
                  <form onSubmit={handleEditar} className="grid grid-cols-1 gap-3">
                    <Input required label="Marca" value={editForm.marca} onChange={f(setEditForm, 'marca')} />
                    <Input required label="Modelo" value={editForm.modelo} onChange={f(setEditForm, 'modelo')} />
                    <Input required label="Color" value={editForm.color} onChange={f(setEditForm, 'color')} />
                    <Input required label="Matrícula" value={editForm.matricula} onChange={f(setEditForm, 'matricula')} icon={Hash} />
                    <Button type="submit" disabled={editLoading} className="w-full mt-1 gap-1.5">
                      {editLoading ? <Loader2 className="animate-spin w-4 h-4" /> : <><CheckCircle2 size={15} /> Guardar</>}
                    </Button>
                  </form>
                </div>
              ) : (
                <div className="p-5 flex items-start justify-between gap-3">
                  <div className="flex gap-4 items-center">
                    <div className="p-3 bg-blue-100 text-blue-600 rounded-xl shrink-0">
                      <CarFront size={26} />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg text-slate-800 leading-tight">{v.marca} {v.modelo}</h4>
                      <p className="text-slate-500 text-sm capitalize mt-0.5">{v.color}</p>
                      <span className="inline-block mt-1.5 font-mono text-xs font-bold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg tracking-widest">
                        {v.matricula}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 shrink-0">
                    <button
                      onClick={() => startEdit(v)}
                      className="text-slate-400 hover:text-blue-600 p-1.5 rounded-lg hover:bg-blue-50 transition"
                      title="Editar"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => handleEliminar(v.id)}
                      className="text-slate-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition"
                      title="Eliminar"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
