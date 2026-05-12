import { createContext, useContext, useState, useEffect } from 'react';
import { getUserRole } from '../utils/jwt';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = () => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      setIsAuthenticated(true);
      setRole(getUserRole(token));
    } else {
      setIsAuthenticated(false);
      setRole(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    checkAuth();
    
    // Escuchar el evento personalizado emitido por el interceptor de api.js
    const handleLogoutEvent = () => {
      setIsAuthenticated(false);
      setRole(null);
    };
    
    window.addEventListener('auth:logout', handleLogoutEvent);
    return () => window.removeEventListener('auth:logout', handleLogoutEvent);
  }, []);

  const loginContext = (token, refreshToken) => {
    localStorage.setItem('accessToken', token);
    localStorage.setItem('refreshToken', refreshToken);
    checkAuth();
  };

  const logoutContext = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    checkAuth();
  };

  if (loading) return <div className="min-h-screen bg-slate-50 flex items-center justify-center">Cargando...</div>;

  return (
    <AuthContext.Provider value={{ isAuthenticated, role, loading, loginContext, logoutContext }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
