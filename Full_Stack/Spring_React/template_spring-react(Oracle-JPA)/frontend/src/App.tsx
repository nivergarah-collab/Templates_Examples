/*
 * App.tsx - Componente principal de la aplicacion.
 * Define las rutas de la aplicacion usando React Router v6.
 * Las rutas protegidas se envuelven con ProtectedRoute que verifica
 * autenticacion y roles. Layout proporciona la barra de navegacion
 * y el contenedor principal.
 */

import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import CoursesPage from './pages/CoursesPage';
import RealTimeCoursesPage from './pages/RealTimeCoursesPage';
import EnrollmentPage from './pages/EnrollmentPage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route element={<Layout />}>
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Navigate to="/courses" replace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/courses"
            element={
              <ProtectedRoute>
                <CoursesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-enrollments"
            element={
              <ProtectedRoute>
                <EnrollmentPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/realtime-courses"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <RealTimeCoursesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}

export default App;
