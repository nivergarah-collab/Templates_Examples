/*
 * pages/RealTimeCoursesPage.tsx - Panel de administracion en tiempo real.
 * Solo accesible para usuarios ADMIN. Carga cursos via API REST
 * y mantiene la lista sincronizada via WebSocket. Permite crear y
 * eliminar cursos en tiempo real usando el hook useSocket.
 */

import { useState, useEffect } from 'react';
import { courseService } from '../services/courseService';
import { useSocket } from '../hooks/useSocket';
import CourseCard from '../components/CourseCard';
import type { Course } from '../types';

function RealTimeCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [code, setCode] = useState('');
  const [credits, setCredits] = useState('');
  const [formError, setFormError] = useState('');
  const socket = useSocket();

  const fetchCourses = async () => {
    try {
      const data = await courseService.getAll({ size: 100 });
      setCourses(data.content);
    } catch (err) {
      console.error('Error fetching courses:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    socket.onPublishCourses((incomingCourses: Course[]) => {
      setCourses(incomingCourses);
    });
  }, [socket]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!name || !description || !code || !credits) {
      setFormError('Todos los campos son obligatorios');
      return;
    }

    socket.emitCreateCourse({
      name,
      description,
      code,
      credits: Number(credits),
    });

    setName('');
    setDescription('');
    setCode('');
    setCredits('');
  };

  const handleDelete = (id: number) => {
    socket.emitDeleteCourse(id);
  };

  if (loading) {
    return <div className="loading">Cargando cursos...</div>;
  }

  return (
    <div className="realtime-page">
      <h1>Gestion de Cursos en Tiempo Real</h1>
      <div className="socket-status">
        Estado: {socket.isConnected ? (
          <span className="status-connected">Conectado</span>
        ) : (
          <span className="status-disconnected">Desconectado</span>
        )}
      </div>

      <div className="realtime-layout">
        <div className="realtime-form">
          <h2>Crear Curso</h2>
          {formError && <div className="alert alert-error">{formError}</div>}
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label htmlFor="rt-name">Nombre</label>
              <input id="rt-name" type="text" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="form-group">
              <label htmlFor="rt-description">Descripcion</label>
              <textarea id="rt-description" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="form-group">
              <label htmlFor="rt-code">Codigo</label>
              <input id="rt-code" type="text" value={code} onChange={(e) => setCode(e.target.value)} />
            </div>
            <div className="form-group">
              <label htmlFor="rt-credits">Creditos</label>
              <input id="rt-credits" type="number" value={credits} onChange={(e) => setCredits(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary btn-block">
              Crear Curso
            </button>
          </form>
        </div>

        <div className="realtime-list">
          <h2>Cursos ({courses.length})</h2>
          {courses.length === 0 ? (
            <div className="empty-state">No hay cursos.</div>
          ) : (
            <div className="course-grid">
              {courses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  showDelete
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default RealTimeCoursesPage;
