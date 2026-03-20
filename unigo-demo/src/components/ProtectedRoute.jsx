import { Navigate } from 'react-router-dom';
import { isAuthenticated } from '../services/auth.service';

const ProtectedRoute = ({ children }) => {
  if (!isAuthenticated()) {
    // Si no está autenticado, redirigir a login
    return <Navigate to="/login" replace />;
  }

  // Si está autenticado, renderizar el componente hijo
  return children;
};

export default ProtectedRoute;
