/*
 * main.tsx - Punto de entrada de la aplicacion React.
 * Renderiza el componente App dentro de BrowserRouter para habilitar
 * el enrutamiento del lado del cliente con React Router v6.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
