/*
 * components/Navbar.tsx - Barra de navegacion superior.
 * Muestra enlaces a las secciones principales y el boton
 * de cerrar sesion. Los administradores ven un enlace
 * adicional al panel de tiempo real.
 */

import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

function Navbar() {
  const { user, isAuthenticated, logout } = useContext(AuthContext);

  if (!isAuthenticated) {
    return (
      <nav className="navbar">
        <div className="navbar-brand">
          <Link to="/">Template</Link>
        </div>
        <div className="navbar-links">
          <Link to="/login">Iniciar Sesion</Link>
          <Link to="/register">Registrarse</Link>
        </div>
      </nav>
    );
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/">Template</Link>
      </div>
      <div className="navbar-links">
        <Link to="/courses">Cursos</Link>
        <Link to="/my-enrollments">Mis Inscripciones</Link>
        {user?.role === 'ADMIN' && (
          <Link to="/realtime-courses">Gestion Cursos</Link>
        )}
        <Link to="/profile">Perfil</Link>
        <button className="btn-logout" onClick={logout}>
          Cerrar Sesion
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
