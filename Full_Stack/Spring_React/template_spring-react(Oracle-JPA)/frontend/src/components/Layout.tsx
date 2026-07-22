/*
 * components/Layout.tsx - Layout principal de la aplicacion.
 * Renderiza la barra de navegacion (Navbar) y el contenido
 * de la ruta activa mediante <Outlet /> de React Router.
 */

import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

function Layout() {
  return (
    <div className="layout">
      <Navbar />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
