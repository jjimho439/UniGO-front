import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './components/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import MisViajes from './pages/MisViajes';
import MisVehiculos from './pages/MisVehiculos';
import Perfil from './pages/Perfil';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* Rutas Públicas */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Rutas Privadas Comunes */}
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        
        {/* Rutas Privadas Conductor */}
        <Route path="/mis-viajes" element={<ProtectedRoute><MisViajes /></ProtectedRoute>} />
        <Route path="/vehiculos" element={<ProtectedRoute><MisVehiculos /></ProtectedRoute>} />
        <Route path="/perfil" element={<ProtectedRoute><Perfil /></ProtectedRoute>} />

        {/* Ruta Admin (Layout Completo) */}
        <Route path="/admin" element={<ProtectedRoute requiredRole="ADMIN"><AdminDashboard /></ProtectedRoute>} />
        
        {/* Redirect Root */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
