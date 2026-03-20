import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Car, Lock, User, Mail, ArrowRight, Loader2 } from 'lucide-react';
import { register } from '../services/auth.service';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

export default function Register() {
  const [formData, setFormData] = useState({
    nombre: '',
    username: '',
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();
  const { loginContext } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const { access } = await register(formData);
      
      // El backend no devuelve refresh token en register según api-docs.
      // O redirigir a Login o iniciar sesión directamente si tenemos el access token
      if (access) {
         loginContext(access, ''); 
         navigate('/dashboard');
      } else {
         navigate('/login');
      }
    } catch (err) {
      if (err.response?.status === 409) {
        setError('El usuario o email ya se encuentra registrado.');
      } else {
        setError('No se pudo completar el registro. Intenta otra vez.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 sm:px-6 lg:px-8 relative overflow-hidden pb-12">
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-br from-emerald-500 to-emerald-400 rounded-b-[4rem] sm:rounded-b-[8rem] z-0 shadow-lg transform -skew-y-6 -translate-y-12"></div>
      
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-3xl shadow-2xl z-10 border border-slate-100 relative mt-16">
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center shadow-inner mb-4">
            <User size={32} strokeWidth={2.5} />
          </div>
          <h2 className="mt-2 text-3xl font-extrabold text-slate-800 tracking-tight">
            Únete a UniGo
          </h2>
          <p className="mt-2 text-sm text-slate-500 font-medium">
            Crea tu cuenta para compartir viajes al campus
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 text-red-600 border border-red-200 text-sm rounded-xl p-4 flex items-center font-medium">
              <span className="block sm:inline">{error}</span>
            </div>
          )}
          
          <div className="space-y-4">
            <Input
              id="nombre"
              name="nombre"
              type="text"
              label="Nombre Completo"
              icon={User}
              required
              placeholder="Ej: Juan Pérez"
              value={formData.nombre}
              onChange={handleChange}
            />
            <Input
              id="username"
              name="username"
              type="text"
              label="Nombre de Usuario"
              icon={User}
              required
              placeholder="Ej: juan.perez"
              value={formData.username}
              onChange={handleChange}
            />
            <Input
              id="email"
              name="email"
              type="email"
              label="Correo Electrónico"
              icon={Mail}
              required
              placeholder="Ej: juan@universidad.edu"
              value={formData.email}
              onChange={handleChange}
            />
            <Input
              id="password"
              name="password"
              type="password"
              label="Contraseña"
              icon={Lock}
              required
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
            />
          </div>

          <div>
            <Button type="submit" disabled={loading} className="w-full group !bg-emerald-600 hover:!bg-emerald-700 focus:!ring-emerald-500">
              {loading ? (
                 <Loader2 className="animate-spin h-5 w-5 text-white" />
              ) : (
                <>
                  Registrarse
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </Button>
          </div>
          <div className="text-center mt-4">
            <p className="text-sm text-slate-600">
              ¿Ya tienes cuenta? <Link to="/login" className="font-bold text-emerald-600 hover:text-emerald-500">Inicia sesión</Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
