import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationsContext';
import { LogOut, Navigation, Menu, X, MessageCircle, Star } from 'lucide-react';
import { useState } from 'react';

function BadgeDot({ count }) {
  if (!count || count === 0) return null;
  return (
    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center leading-none pointer-events-none">
      {count > 9 ? '9+' : count}
    </span>
  );
}

export default function Navbar() {
  const { isAuthenticated, role, logoutContext } = useAuth();
  const { chatBadge, reservasBadge, viajesBadge } = useNotifications();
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
          { name: 'Mis Reservas', path: '/mis-reservas', badge: reservasBadge },
          { name: 'Mis Viajes', path: '/mis-viajes', badge: viajesBadge },
          { name: 'Vehículos', path: '/vehiculos' },
          { name: 'Perfil', path: '/perfil' },
        ]
    : [
        { name: 'Iniciar Sesión', path: '/login' },
        { name: 'Registrarse', path: '/register' }
      ];

  const iconLinks = isAuthenticated && role !== 'ADMIN'
    ? [
        { icon: MessageCircle, path: '/chat', label: 'Chat', badge: chatBadge },
        { icon: Star, path: '/valoraciones', label: 'Valoraciones' },
      ]
    : [];

  return (
    <>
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
                  className={`relative text-sm font-semibold px-3 py-2 rounded-lg transition-colors ${
                    isActive
                      ? 'text-blue-600 bg-blue-50'
                      : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
                  }`}
                >
                  {link.name}
                  <BadgeDot count={link.badge} />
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
                      className={`relative p-2 rounded-lg transition-colors ${
                        isActive
                          ? 'text-blue-600 bg-blue-50'
                          : 'text-slate-500 hover:text-blue-600 hover:bg-slate-50'
                      }`}
                    >
                      <link.icon size={18} />
                      <BadgeDot count={link.badge} />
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
          <div className="flex md:hidden items-center gap-3">
            {/* Badges resumen en móvil (chat + reservas + viajes) */}
            {isAuthenticated && role !== 'ADMIN' && (chatBadge + reservasBadge + viajesBadge) > 0 && (
              <span className="w-5 h-5 bg-red-500 text-white text-[11px] font-bold rounded-full flex items-center justify-center">
                {Math.min(chatBadge + reservasBadge + viajesBadge, 9)}
              </span>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-slate-500 hover:text-slate-900 focus:outline-none p-2"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

    </nav>

      {/* Mobile Nav — overlay fijo, no empuja el contenido */}
      {mobileMenuOpen && (
        <>
          {/* Backdrop */}
          <div
            className="md:hidden fixed inset-0 z-40 bg-black/25 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          {/* Panel */}
          <div className="md:hidden fixed top-16 left-0 right-0 z-50 bg-white border-t border-slate-100 shadow-2xl max-h-[calc(100dvh-4rem)] overflow-y-auto">
            <div className="px-2 pt-2 pb-4 space-y-1">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`relative flex items-center justify-between px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                      isActive
                        ? 'text-blue-600 bg-blue-50'
                        : 'text-slate-700 hover:text-blue-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>{link.name}</span>
                    {link.badge > 0 && (
                      <span className="min-w-[20px] h-5 px-1 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                        {link.badge > 9 ? '9+' : link.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
              {iconLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-4 py-3 rounded-xl text-base font-medium text-slate-700 hover:text-blue-600 hover:bg-slate-50"
                >
                  <span className="flex items-center gap-2">
                    <link.icon size={18} />
                    {link.label}
                  </span>
                  {link.badge > 0 && (
                    <span className="min-w-[20px] h-5 px-1 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                      {link.badge > 9 ? '9+' : link.badge}
                    </span>
                  )}
                </Link>
              ))}
              {isAuthenticated && (
                <button
                  onClick={() => { setMobileMenuOpen(false); handleLogout(); }}
                  className="w-full text-left flex items-center gap-2 px-4 py-3 rounded-xl text-base font-medium text-red-600 hover:bg-red-50"
                >
                  <LogOut size={18} />
                  Cerrar Sesión
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
