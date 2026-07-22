/*
 * services/courseService.ts - Servicio de cursos.
 * Metodos CRUD para cursos usando la API REST.
 * Todos los metodos retornan promesas tipadas.
 */

import api from './api';
import { Course, PaginatedResponse } from '../types';

export const courseService = {
  getAll: (params?: Record<string, unknown>): Promise<PaginatedResponse<Course>> =>
    api.get('/courses', { params }).then(res => res.data),

  getById: (id: number): Promise<Course> =>
    api.get(`/courses/${id}`).then(res => res.data),

  create: (data: Partial<Course>): Promise<Course> =>
    api.post('/courses', data).then(res => res.data),

  update: (id: number, data: Partial<Course>): Promise<Course> =>
    api.put(`/courses/${id}`, data).then(res => res.data),

  delete: (id: number): Promise<void> =>
    api.delete(`/courses/${id}`),
};
