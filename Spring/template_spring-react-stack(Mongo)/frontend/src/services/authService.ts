/*
 * services/authService.ts - Servicio de autenticacion.
 * Proporciona metodos para login, registro, obtencion de perfil
 * y recuperacion de contrasenia. Todos los metodos usan la
 * instancia de axios configurada en api.ts.
 */

import api from './api';
import type { LoginRequest, RegisterRequest, AuthResponse, User } from '../types';

export const login = async (data: LoginRequest): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>('/auth/login', data);
  return response.data;
};

export const register = async (data: RegisterRequest): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>('/auth/register', data);
  return response.data;
};

export const getMe = async (): Promise<User> => {
  const response = await api.get<User>('/auth/me');
  return response.data;
};

export const forgotPassword = async (email: string): Promise<void> => {
  await api.post('/auth/forgot-password', { email });
};

export const resetPassword = async (token: string, password: string): Promise<void> => {
  await api.post('/auth/reset-password', { token, password });
};
