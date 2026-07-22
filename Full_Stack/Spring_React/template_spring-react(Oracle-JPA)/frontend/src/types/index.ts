/*
 * types/index.ts - Definiciones de tipos e interfaces TypeScript.
 * Centraliza todos los tipos usados en la aplicacion para mantener
 * consistencia y facilitar el mantenimiento.
 *
 * NOTA: Los IDs son de tipo number (Long de Oracle/JPA), no string como en MongoDB.
 * La paginacion usa la estructura de Spring Data JPA Page (content, totalElements, number, etc.).
 */

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  age: number;
  role: 'USER' | 'ADMIN' | 'TEACHER';
}

export interface Course {
  id: number;
  name: string;
  code: string;
  description: string;
  credits: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Enrollment {
  id: number;
  userId: number;
  userName: string;
  courseId: number;
  courseName: string;
  enrollmentDate: string;
  status: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  age: number;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  numberOfElements: number;
}
