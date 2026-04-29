import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './components/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import MisViajes from './pages/MisViajes';
import MisVehiculos from './pages/MisVehiculos';
import Perfil from './pages/Perfil';
import AdminDashboard from './pages/AdminDashboard';
import DetalleViaje from './pages/DetalleViaje';
import MisReservas from './pages/MisReservas';
import ReservasViaje from './pages/ReservasViaje';
import Chat from './pages/Chat';
import Valoraciones from './pages/Valoraciones';

function App() {
  return (
    <Routes>
      {/* Ruta pública — Landing */}
      <Route path="/" element={<LandingPage />} />

      {/* Rutas con layout (Navbar + contenido) */}
      <Route element={<MainLayout />}>
        {/* Rutas Públicas */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Rutas Privadas Comunes */}
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/viaje/:id" element={<ProtectedRoute><DetalleViaje /></ProtectedRoute>} />
        <Route path="/mis-reservas" element={<ProtectedRoute><MisReservas /></ProtectedRoute>} />
        <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
        <Route path="/chat/:id" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
        <Route path="/valoraciones" element={<ProtectedRoute><Valoraciones /></ProtectedRoute>} />
        <Route path="/perfil" element={<ProtectedRoute><Perfil /></ProtectedRoute>} />

        {/* Rutas Privadas Conductor */}
        <Route path="/mis-viajes" element={<ProtectedRoute><MisViajes /></ProtectedRoute>} />
        <Route path="/viaje/:id/reservas" element={<ProtectedRoute><ReservasViaje /></ProtectedRoute>} />
        <Route path="/vehiculos" element={<ProtectedRoute><MisVehiculos /></ProtectedRoute>} />

        {/* Ruta Admin */}
        <Route path="/admin" element={<ProtectedRoute requiredRole="ADMIN"><AdminDashboard /></ProtectedRoute>} />
        
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
