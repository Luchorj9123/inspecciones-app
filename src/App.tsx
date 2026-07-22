import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { NewInspection } from './pages/NewInspection';
import { InspectionForm } from './pages/InspectionForm';
import { InspectionDetail } from './pages/InspectionDetail';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/nueva" element={<ProtectedRoute><NewInspection /></ProtectedRoute>} />
          <Route path="/inspeccion/:id" element={<ProtectedRoute><InspectionDetail /></ProtectedRoute>} />
          <Route path="/inspeccion/:id/editar" element={<ProtectedRoute><InspectionForm /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
