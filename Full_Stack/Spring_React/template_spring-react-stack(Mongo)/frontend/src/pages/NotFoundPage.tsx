/*
 * pages/NotFoundPage.tsx - Pagina 404.
 * Muestra un mensaje de error cuando la ruta no existe
 * y proporciona un enlace para volver al inicio.
 */

import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <div className="not-found-page">
      <h1>404</h1>
      <p>Pagina no encontrada</p>
      <Link to="/" className="btn btn-primary">
        Volver al Inicio
      </Link>
    </div>
  );
}

export default NotFoundPage;
