/*
 * types/index.ts - Definiciones de tipos e interfaces TypeScript.
 * Centraliza todos los tipos usados en la aplicacion para mantener
 * consistencia y facilitar el mantenimiento.
 */

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  age: number;
  role: 'USER' | 'ADMIN';
  cartId: string;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  code: string;
  price: number;
  stock: number;
  category: string;
  thumbnails: string[];
  status: boolean;
  createdAt: string;
  updatedAt: string;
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
  docs: T[];
  totalDocs: number;
  limit: number;
  page: number;
  totalPages: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
  prevPage: number | null;
  nextPage: number | null;
}
