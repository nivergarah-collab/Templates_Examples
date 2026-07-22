/*
 * pages/CoursesPage.tsx - Pagina de listado de cursos.
 * Obtiene cursos paginados desde la API, permite filtrar
 * por nombre. Cada curso se muestra como una tarjeta CourseCard
 * con opcion de inscribirse.
 */

import { useState, useEffect, useContext } from 'react';
import { courseService } from '../services/courseService';
import { enrollmentService } from '../services/enrollmentService';
import CourseCard from '../components/CourseCard';
import Pagination from '../components/Pagination';
import { AuthContext } from '../context/AuthContext';
import type { Course } from '../types';

function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState<number | null>(null);
  const { user } = useContext(AuthContext);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const params: Record<string, unknown> = { page, size: 6 };
      if (search) params.name = search;
      const data = await courseService.getAll(params);
      setCourses(data.content);
      setTotalPages(data.totalPages);
    } catch (err) {
      console.error('Error fetching courses:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [page, search]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(0);
  };

  const handleEnroll = async (courseId: number) => {
    setEnrolling(courseId);
    try {
      await enrollmentService.create(courseId);
      alert('Inscripcion exitosa');
    } catch (err) {
      console.error('Error enrolling:', err);
      alert('Error al inscribirse');
    } finally {
      setEnrolling(null);
    }
  };

  return (
    <div className="courses-page">
      <h1>Cursos</h1>
      <form className="courses-search" onSubmit={handleSearch}>
        <div className="filter-group">
          <input
            type="text"
            placeholder="Buscar por nombre..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">Buscar</button>
        </div>
      </form>

      {loading ? (
        <div className="loading">Cargando cursos...</div>
      ) : courses.length === 0 ? (
        <div className="empty-state">No hay cursos disponibles.</div>
      ) : (
        <>
          <div className="course-grid">
            {courses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                showEnroll={!!user && user.role !== 'ADMIN'}
                onEnroll={handleEnroll}
              />
            ))}
          </div>
          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </div>
  );
}

export default CoursesPage;
