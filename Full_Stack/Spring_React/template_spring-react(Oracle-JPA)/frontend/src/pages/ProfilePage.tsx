/*
 * pages/ProfilePage.tsx - Pagina de perfil de usuario.
 * Muestra la informacion del usuario autenticado obtenida
 * del AuthContext: nombre completo, email, edad y rol.
 */

import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

function ProfilePage() {
  const { user } = useContext(AuthContext);

  if (!user) {
    return <div className="loading">Cargando...</div>;
  }

  return (
    <div className="profile-page">
      <h1>Mi Perfil</h1>
      <div className="profile-card">
        <div className="profile-field">
          <span className="profile-label">Nombre completo:</span>
          <span className="profile-value">{user.fullName}</span>
        </div>
        <div className="profile-field">
          <span className="profile-label">Email:</span>
          <span className="profile-value">{user.email}</span>
        </div>
        <div className="profile-field">
          <span className="profile-label">Edad:</span>
          <span className="profile-value">{user.age}</span>
        </div>
        <div className="profile-field">
          <span className="profile-label">Rol:</span>
          <span className="profile-value">{user.role === 'ADMIN' ? 'Administrador' : user.role === 'TEACHER' ? 'Profesor' : 'Usuario'}</span>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
