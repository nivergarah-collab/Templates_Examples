/*
 * hooks/useSocket.ts - Hook personalizado para WebSocket (Socket.IO).
 * Encapsula la logica de conexion, eventos de productos en tiempo real
 * y limpieza automatica al desmontar el componente.
 * Envia el token JWT como parametro de autenticacion en la conexion.
 */

import { useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import type { Product } from '../types';

interface SocketEvents {
  onProductUpdate: (callback: (product: Product) => void) => void;
  onProductDeleted: (callback: (id: string) => void) => void;
  emitCreateProduct: (data: Partial<Product>) => void;
  emitDeleteProduct: (id: string) => void;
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

  const onProductUpdate = (callback: (product: Product) => void) => {
    socketRef.current?.on('productUpdate', callback);
  };

  const onProductDeleted = (callback: (id: string) => void) => {
    socketRef.current?.on('productDeleted', callback);
  };

  const emitCreateProduct = (data: Partial<Product>) => {
    socketRef.current?.emit('createProduct', data);
  };

  const emitDeleteProduct = (id: string) => {
    socketRef.current?.emit('deleteProduct', id);
  };

  return {
    isConnected,
    onProductUpdate,
    onProductDeleted,
    emitCreateProduct,
    emitDeleteProduct,
  };
}
