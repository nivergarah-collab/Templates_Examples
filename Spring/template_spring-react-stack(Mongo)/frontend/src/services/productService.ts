/*
 * services/productService.ts - Servicio de productos.
 * Metodos CRUD para productos usando la API REST.
 * Todos los metodos retornan promesas tipadas.
 */

import api from './api';
import type { Product, PaginatedResponse } from '../types';

export interface GetProductsParams {
  page?: number;
  limit?: number;
  category?: string;
  sort?: string;
  query?: string;
}

export const getProducts = async (params?: GetProductsParams): Promise<PaginatedResponse<Product>> => {
  const response = await api.get<PaginatedResponse<Product>>('/products', { params });
  return response.data;
};

export const getProductById = async (id: string): Promise<Product> => {
  const response = await api.get<Product>(`/products/${id}`);
  return response.data;
};

export const createProduct = async (data: Partial<Product>): Promise<Product> => {
  const response = await api.post<Product>('/products', data);
  return response.data;
};

export const updateProduct = async (id: string, data: Partial<Product>): Promise<Product> => {
  const response = await api.put<Product>(`/products/${id}`, data);
  return response.data;
};

export const deleteProduct = async (id: string): Promise<void> => {
  await api.delete(`/products/${id}`);
};
