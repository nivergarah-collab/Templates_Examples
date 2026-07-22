/*
 * pages/EnrollmentPage.tsx - Pagina de inscripciones del usuario.
 * Muestra las inscripciones activas del usuario autenticado
 * y permite cancelarlas.
 */

import { useState, useEffect, useContext } from 'react';
import { enrollmentService } from '../services/enrollmentService';
import { AuthContext } from '../context/AuthContext';
import type { Enrollment } from '../types';

function EnrollmentPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  const fetchEnrollments = async () => {
    try {
      const data = await enrollmentService.getMyEnrollments();
      setEnrollments(data);
    } catch (err) {
      console.error('Error fetching enrollments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const handleDelete = async (id: number) => {
    try {
      await enrollmentService.delete(id);
      setEnrollments((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      console.error('Error deleting enrollment:', err);
      alert('Error al cancelar inscripcion');
    }
  };

  if (loading) {
    return <div className="loading">Cargando inscripciones...</div>;
  }

  return (
    <div className="enrollments-page">
      <h1>Mis Inscripciones</h1>
      {enrollments.length === 0 ? (
        <div className="empty-state">No tienes inscripciones activas.</div>
      ) : (
        <div className="enrollments-list">
          {enrollments.map((enrollment) => (
            <div key={enrollment.id} className="enrollment-card">
              <div className="enrollment-info">
                <h3>{enrollment.courseName}</h3>
                <span className="enrollment-date">
                  Inscrito el: {new Date(enrollment.enrollmentDate).toLocaleDateString()}
                </span>
                <span className={`enrollment-status ${enrollment.status}`}>
                  {enrollment.status}
                </span>
              </div>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => handleDelete(enrollment.id)}
              >
                Cancelar
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default EnrollmentPage;
