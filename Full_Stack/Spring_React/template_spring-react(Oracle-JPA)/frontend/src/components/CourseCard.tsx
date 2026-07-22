/*
 * components/CourseCard.tsx - Tarjeta de visualizacion de curso.
 * Muestra informacion basica del curso: nombre, codigo, descripcion,
 * creditos y estado (activo/inactivo). Opcionalmente incluye boton de
 * eliminacion para administradores.
 */

import type { Course } from '../types';

interface CourseCardProps {
  course: Course;
  showDelete?: boolean;
  onDelete?: (id: number) => void;
  showEnroll?: boolean;
  onEnroll?: (id: number) => void;
}

function CourseCard({ course, showDelete, onDelete, showEnroll, onEnroll }: CourseCardProps) {
  return (
    <div className="course-card">
      <h3 className="course-card-title">{course.name}</h3>
      <span className="course-card-code">{course.code}</span>
      <p className="course-card-description">{course.description}</p>
      <div className="course-card-details">
        <span className="course-card-credits">Creditos: {course.credits}</span>
        <span className={`course-card-status ${course.active ? 'active' : 'inactive'}`}>
          {course.active ? 'Activo' : 'Inactivo'}
        </span>
      </div>
      <div className="course-card-actions">
        {showEnroll && onEnroll && (
          <button
            className="btn btn-primary btn-sm"
            onClick={() => onEnroll(course.id)}
          >
            Inscribirse
          </button>
        )}
        {showDelete && onDelete && (
          <button
            className="btn btn-danger btn-sm"
            onClick={() => onDelete(course.id)}
          >
            Eliminar
          </button>
        )}
      </div>
    </div>
  );
}

export default CourseCard;
