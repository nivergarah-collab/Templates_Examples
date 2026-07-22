/*
 * services/enrollmentService.ts - Servicio de inscripciones.
 * Metodos para gestionar inscripciones a cursos.
 * Todos los metodos retornan promesas tipadas.
 */

import api from './api';
import { Enrollment } from '../types';

export const enrollmentService = {
  getMyEnrollments: (): Promise<Enrollment[]> =>
    api.get('/enrollments/my').then(res => res.data),

  getByCourse: (courseId: number): Promise<Enrollment[]> =>
    api.get(`/enrollments/course/${courseId}`).then(res => res.data),

  create: (courseId: number): Promise<Enrollment> =>
    api.post('/enrollments', { courseId }).then(res => res.data),

  delete: (id: number): Promise<void> =>
    api.delete(`/enrollments/${id}`),
};
