import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Car, Lock, User, ArrowRight, Loader2 } from 'lucide-react';
import { login } from '../services/auth.service';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();
  const { loginContext } = useAuth();

  // Si la sesión se cerró por baneo, mostrar aviso inmediatamente
  useEffect(() => {
    const reason = sessionStorage.getItem('logout_reason');
    if (reason === 'banned') {
      setError('Tu cuenta ha sido suspendida. Contacta con el administrador.');
      sessionStorage.removeItem('logout_reason');
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const data = await login(username, password);
      if (data && data.access) {
        // Enviar tokens al context global, él se encarga de checkAuth()
        loginContext(data.access, data.refresh);
        navigate('/dashboard'); // MainLayout y Routes redirigirán al Admin si aplica
      }
    } catch (err) {
      if (err.response?.status === 403) {
        setError('Tu cuenta ha sido suspendida. Contacta con el administrador.');
      } else {
        setError('Credenciales inválidas. Revisa tu usuario y contraseña.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Decorators */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-br from-blue-600 to-blue-400 rounded-b-[4rem] sm:rounded-b-[8rem] z-0 shadow-lg transform -skew-y-6 -translate-y-12"></div>
      
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-3xl shadow-2xl z-10 border border-slate-100 relative">
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center shadow-inner mb-4">
            <Car size={32} strokeWidth={2.5} />
          </div>
          <h2 className="mt-2 text-3xl font-extrabold text-slate-800 tracking-tight">
            Bienvenido a UniGo
          </h2>
          <p className="mt-2 text-sm text-slate-500 font-medium">
            Introduce tus credenciales para continuar
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 text-red-600 border border-red-200 text-sm rounded-xl p-4 flex items-center font-medium animate-pulse">
              <span className="block sm:inline">{error}</span>
            </div>
          )}
          
          <div className="space-y-4">
            <Input
              id="username"
              name="username"
              type="text"
              label="Usuario"
              icon={User}
              required
              placeholder="Ej: juan.perez"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            
            <Input
              id="password"
              name="password"
              type="password"
              label="Contraseña"
              icon={Lock}
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div>
            <Button type="submit" disabled={loading} className="w-full group">
              {loading ? (
                 <Loader2 className="animate-spin h-5 w-5 text-white" />
              ) : (
                <>
                  Iniciar Sesión
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </Button>
          </div>
          
          <div className="text-center mt-4">
            <p className="text-sm text-slate-600">
              ¿No tienes cuenta? <Link to="/register" className="font-bold text-blue-600 hover:text-blue-500">Regístrate</Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
