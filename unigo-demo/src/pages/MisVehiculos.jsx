import { useState, useEffect } from 'react';
import { getMisVehiculos, createVehiculo, deleteVehiculo } from '../services/vehiculo.service';
import { CarFront, Plus, Trash2, Loader2, AlertCircle } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';

export default function MisVehiculos() {
  const [vehiculos, setVehiculos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState({ marca: '', modelo: '', color: '', matricula: '' });
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    cargarVehiculos();
  }, []);

  const cargarVehiculos = async () => {
    try {
      setLoading(true);
      const data = await getMisVehiculos();
      setVehiculos(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err.response?.status === 404) {
        setVehiculos([]); // No tiene vehículos registrados todavía.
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
      setForm({ marca: '', modelo: '', color: '', matricula: '' });
      cargarVehiculos();
    } catch (err) {
      alert('Error guardando vehículo');
    } finally {
      setFormLoading(false);
    }
  };

  const handleEliminar = async (id) => {
    if (window.confirm('¿Seguro de eliminar este vehículo?')) {
      try {
        await deleteVehiculo(id);
        cargarVehiculos();
      } catch (err) {
        alert('Error eliminando vehículo');
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Mis Vehículos</h1>
          <p className="text-slate-500">Administra los coches con los que publicarás viajes.</p>
        </div>
        <Button onClick={() => setIsFormOpen(!isFormOpen)} className="gap-2">
          {isFormOpen ? 'Cancelar' : <><Plus size={18} /> Nuevo Vehículo</>}
        </Button>
      </div>

      {isFormOpen && (
        <Card className="mb-8 p-6 bg-slate-50 border-blue-100">
          <h3 className="font-bold text-lg mb-4">Añadir Nuevo Vehículo</h3>
          <form onSubmit={handleCrear} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input required label="Marca" placeholder="Ej: Toyota" value={form.marca} onChange={e=>setForm({...form, marca: e.target.value})} />
            <Input required label="Modelo" placeholder="Ej: Yaris" value={form.modelo} onChange={e=>setForm({...form, modelo: e.target.value})} />
            <Input required label="Color" placeholder="Ej: Gris" value={form.color} onChange={e=>setForm({...form, color: e.target.value})} />
            <Input required label="Matrícula" placeholder="Ej: 1234ABC" value={form.matricula} onChange={e=>setForm({...form, matricula: e.target.value})} />
            <div className="sm:col-span-2 flex justify-end mt-2">
              <Button type="submit" disabled={formLoading} className="w-full sm:w-auto">
                {formLoading ? <Loader2 className="animate-spin w-5 h-5 mx-6" /> : 'Guardar Vehículo'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {loading ? (
        <div className="animate-pulse flex space-x-4"><div className="rounded-2xl bg-slate-200 h-32 w-full"></div></div>
      ) : error ? (
        <div className="text-red-500 bg-red-50 p-4 rounded-xl flex items-center gap-2"><AlertCircle /> {error}</div>
      ) : vehiculos.length === 0 ? (
        <div className="text-center p-12 bg-white rounded-2xl border border-slate-200">
          <CarFront size={48} className="mx-auto text-slate-300 mb-4" />
          <h3 className="text-xl font-bold text-slate-700">Aún no eres conductor</h3>
          <p className="text-slate-500 mt-1">Añade tu primer vehículo para empezar a publicar viajes.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {vehiculos.map(v => (
            <Card key={v.id} className="p-6 flex justify-between items-start">
              <div className="flex gap-4 items-center">
                <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
                  <CarFront size={28} />
                </div>
                <div>
                  <h4 className="font-bold text-lg text-slate-800">{v.marca} {v.modelo}</h4>
                  <p className="text-slate-500 text-sm capitalize">Color: {v.color}</p>
                </div>
              </div>
              <button onClick={() => handleEliminar(v.id)} className="text-slate-400 hover:text-red-600 p-2 rounded-lg hover:bg-slate-50 transition">
                <Trash2 size={20} />
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
