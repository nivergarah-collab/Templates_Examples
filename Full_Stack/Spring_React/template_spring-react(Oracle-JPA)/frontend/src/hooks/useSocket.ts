/*
 * hooks/useSocket.ts - Hook personalizado para WebSocket (Socket.IO).
 * Encapsula la logica de conexion, eventos de cursos en tiempo real
 * y limpieza automatica al desmontar el componente.
 * Envia el token JWT como parametro de autenticacion en la conexion.
 */

import { useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import type { Course } from '../types';

interface SocketEvents {
  onPublishCourses: (callback: (courses: Course[]) => void) => void;
  emitCreateCourse: (data: Partial<Course>) => void;
  emitDeleteCourse: (id: number) => void;
}

export function useSocket(): { isConnected: boolean } & SocketEvents {
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const socket = io('/ws', {
      transports: ['websocket', 'polling'],
      auth: { token },
    });

    socket.on('connect', () => setIsConnected(true));
    socket.on('disconnect', () => setIsConnected(false));

    socketRef.current = socket;

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  const onPublishCourses = (callback: (courses: Course[]) => void) => {
    socketRef.current?.on('publishCourses', callback);
  };

  const emitCreateCourse = (data: Partial<Course>) => {
    socketRef.current?.emit('createCourse', data);
  };

  const emitDeleteCourse = (id: number) => {
    socketRef.current?.emit('deleteCourse', id);
  };

  return {
    isConnected,
    onPublishCourses,
    emitCreateCourse,
    emitDeleteCourse,
  };
}
