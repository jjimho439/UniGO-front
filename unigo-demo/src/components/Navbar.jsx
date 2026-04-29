import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Navigation, Menu, X, MessageCircle, Star } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { isAuthenticated, role, logoutContext } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logoutContext();
    navigate('/login');
  };

  const navLinks = isAuthenticated
    ? role === 'ADMIN'
      ? [
          { name: 'Panel Admin', path: '/admin' }
        ]
      : [
          { name: 'Buscar Viajes', path: '/dashboard' },
          { name: 'Mis Reservas', path: '/mis-reservas' },
          { name: 'Mis Viajes', path: '/mis-viajes' },
          { name: 'Vehículos', path: '/vehiculos' },
          { name: 'Perfil', path: '/perfil' },
        ]
    : [
        { name: 'Iniciar Sesión', path: '/login' },
        { name: 'Registrarse', path: '/register' }
      ];

  const iconLinks = isAuthenticated && role !== 'ADMIN'
    ? [
        { icon: MessageCircle, path: '/chat', label: 'Chat' },
        { icon: Star, path: '/valoraciones', label: 'Valoraciones' },
      ]
    : [];

  return (
    <nav className="bg-white/80 backdrop-blur-xl shadow-sm border-b border-slate-200/60 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          <Link to={isAuthenticated ? '/dashboard' : '/'} className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-1.5 rounded-lg">
              <Navigation size={22} strokeWidth={2.5} />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-slate-900">UniGo</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-1">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`text-sm font-semibold px-3 py-2 rounded-lg transition-colors ${
                    isActive 
                      ? 'text-blue-600 bg-blue-50' 
                      : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}

            {/* Icon links (chat, valoraciones) */}
            {iconLinks.length > 0 && (
              <div className="flex items-center ml-2 pl-2 border-l border-slate-200 gap-1">
                {iconLinks.map((link) => {
                  const isActive = location.pathname.startsWith(link.path);
                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      title={link.label}
                      className={`p-2 rounded-lg transition-colors ${
                        isActive 
                          ? 'text-blue-600 bg-blue-50' 
                          : 'text-slate-500 hover:text-blue-600 hover:bg-slate-50'
                      }`}
                    >
                      <link.icon size={18} />
                    </Link>
                  );
                })}
              </div>
            )}
            
            {isAuthenticated && (
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-red-600 bg-slate-50 hover:bg-red-50 border border-slate-200 hover:border-red-200 px-4 py-2 rounded-xl transition-all ml-3"
              >
                <LogOut size={16} />
                <span>Salir</span>
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-slate-500 hover:text-slate-900 focus:outline-none p-2"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 shadow-lg">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-3 py-2.5 rounded-lg text-base font-medium transition-colors ${
                    isActive
                      ? 'text-blue-600 bg-blue-50'
                      : 'text-slate-700 hover:text-blue-600 hover:bg-slate-50'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
            {/* Mobile icon links */}
            {iconLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-base font-medium text-slate-700 hover:text-blue-600 hover:bg-slate-50"
              >
                <link.icon size={18} />
                {link.label}
              </Link>
            ))}
            {isAuthenticated && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full text-left flex items-center gap-2 px-3 py-2.5 rounded-lg text-base font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut size={18} />
                Cerrar Sesión
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
