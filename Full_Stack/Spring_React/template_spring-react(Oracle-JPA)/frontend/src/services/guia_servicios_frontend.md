# Guia de Servicios Frontend con Axios

## ¿Que es Axios?

Axios es una libreria para hacer peticiones HTTP desde el navegador o Node.js. Es una alternativa a `fetch()` de JavaScript nativo, pero con caracteristicas adicionales que simplifican el trabajo diario.

## Instancia de Axios

En `src/services/api.ts` creamos una instancia centralizada de Axios:

```ts
const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});
```

Esto significa que todas las peticiones usaran `/api` como prefijo de URL. No necesitamos escribir la URL completa cada vez.

## Interceptors

Los interceptors son funciones que se ejecutan en cada peticion (request) o respuesta (response) automaticamente.

**Request interceptor**: agrega el token JWT al header `Authorization` de cada peticion automaticamente:

```ts
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

Sin esto, tendriamos que agregar el token manualmente en cada llamada.

**Response interceptor**: maneja errores globalmente. Si recibimos un 401 (no autorizado), limpia el token y redirige al login:

```ts
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);
```

## Comparacion con fetch nativo

| Caracteristica | fetch() | Axios |
|---|---|---|
| JSON automatico | Requiere `res.json()` | `response.data` ya es el objeto |
| Timeout | No tiene (hay que implementarlo) | `axios.get(url, { timeout: 5000 })` |
| Interceptors | No tiene | Si, request y response |
| Cancelacion | Compleja | Simple con AbortController |
| Transformacion de datos | Manual | Automatica |
| Manejo de errores | Solo network errors | Codigos HTTP tambien |

## Servicios de ejemplo

```ts
// courseService.ts - CRUD de cursos
export const courseService = {
  getAll: (params) => api.get('/courses', { params }).then(res => res.data),
  getById: (id: number) => api.get(`/courses/${id}`).then(res => res.data),
  create: (data) => api.post('/courses', data).then(res => res.data),
  update: (id: number, data) => api.put(`/courses/${id}`, data).then(res => res.data),
  delete: (id: number) => api.delete(`/courses/${id}`),
};
```

```ts
// enrollmentService.ts - Inscripciones
export const enrollmentService = {
  getMyEnrollments: () => api.get('/enrollments/my').then(res => res.data),
  create: (courseId: number) => api.post('/enrollments', { courseId }).then(res => res.data),
  delete: (id: number) => api.delete(`/enrollments/${id}`),
};
```

En resumen, Axios reduce el codigo boilerplate y provee una API mas limpia y consistente para comunicarse con el backend.

Los IDs son de tipo `number` (Long de Oracle/JPA), no `string` como en MongoDB.
