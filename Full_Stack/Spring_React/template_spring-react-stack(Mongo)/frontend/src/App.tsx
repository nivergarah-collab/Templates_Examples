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
import ProductsPage from './pages/ProductsPage';
import RealTimeProductsPage from './pages/RealTimeProductsPage';
import NotFoundPage from './pages/NotFoundPage';
import { useContext } from 'react';
import { AuthContext } from './context/AuthContext';

function HomeRedirect() {
  const { user } = useContext(AuthContext);
  if (user?.role === 'ADMIN') {
    return <Navigate to="/realtime-products" replace />;
  }
  return <Navigate to="/products" replace />;
}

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
                <HomeRedirect />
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
          <Route
            path="/products"
            element={
              <ProtectedRoute>
                <ProductsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/realtime-products"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <RealTimeProductsPage />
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
