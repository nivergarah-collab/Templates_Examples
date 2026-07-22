# Estructura tipica de un proyecto React + TypeScript

## Indice
1. [Estructura de carpetas](#1-estructura-de-carpetas)
2. [Componentes y JSX](#2-componentes-y-jsx)
3. [Props y State](#3-props-y-state)
4. [Ciclo de vida y efectos](#4-ciclo-de-vida-y-efectos)
5. [Context API](#5-context-api)
6. [React Router](#6-react-router)
7. [Comunicacion con el backend](#7-comunicacion-con-el-backend)
8. [Bloques tipicos de codigo](#8-bloques-tipicos-de-codigo)

---

## 1. Estructura de carpetas

```
src/
├── main.tsx                  # Entry point (renderiza App en #root)
├── App.tsx                   # Componente raiz (define rutas)
├── App.css                   # Estilos globales (opcional)
├── types/                    # Interfaces y tipos TypeScript
│   └── index.ts
├── services/                 # Llamadas a la API (axios)
│   ├── api.ts                # Instancia axios con interceptors
│   ├── authService.ts        # Funciones de autenticacion
│   ├── courseService.ts      # Funciones de cursos
│   └── enrollmentService.ts  # Funciones de inscripciones
├── context/                  # Contextos globales (auth, temas, etc.)
│   └── AuthContext.tsx
├── hooks/                    # Custom hooks
│   └── useSocket.ts
├── components/               # Componentes reutilizables
│   ├── Layout.tsx
│   ├── Navbar.tsx
│   ├── ProtectedRoute.tsx
│   ├── CourseCard.tsx
│   └── Pagination.tsx
├── pages/                    # Paginas (componentes de ruta)
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── ProfilePage.tsx
│   ├── CoursesPage.tsx
│   ├── RealTimeCoursesPage.tsx
│   ├── EnrollmentPage.tsx
│   └── NotFoundPage.tsx
└── styles/
    └── index.css             # Estilos globales
```

---

## 2. Componentes y JSX

En Handlebars, escribias HTML con plantillas:
```handlebars
<h1>{{title}}</h1>
{{#each products}}
  <div class="card">{{this.title}}</div>
{{/each}}
```

En React, escribes **JSX** — HTML dentro de JavaScript:
```tsx
function CourseList({ title, courses }: CourseListProps) {
  return (
    <div>
      <h1>{title}</h1>
      {courses.map(course => (
        <div className="card" key={course.id}>
          {course.name}
        </div>
      ))}
    </div>
  );
}
```

### Diferencias JSX vs HTML

| HTML / Handlebars         | JSX (React)                     | Explicacion                              |
|---------------------------|---------------------------------|------------------------------------------|
| `class="card"`            | `className="card"`              | `class` es palabra reservada en JS       |
| `style="color: red"`      | `style={{ color: 'red' }}`      | Objeto JS en vez de string               |
| `onclick="handler()"`     | `onClick={handler}`             | camelCase + funcion (no string)          |
| `{{#each items}}`         | `{items.map(item => ...)}`      | JS nativo en vez de helper               |
| `{{#if user}}`            | `{user && <Profile />}`         | JS nativo en vez de helper               |
| `<input value="x">`       | `<input value={x} onChange={...}/>` | Value + onChange obligatorio          |
| `href="/ruta"`            | `href="/ruta"` o `Link to="/ruta"` | Link de react-router evita recarga   |

---

## 3. Props y State

```tsx
// Props: datos que RECIBE un componente (como argumentos de funcion)
interface GreetingProps {
  name: string;
  age?: number;  // opcional
}

function Greeting({ name, age }: GreetingProps) {
  return (
    <div>
      Hola {name}, {age ?? "?"} años
    </div>
  );
}

// Uso: <Greeting name="Ana" age={30} />

// State: datos INTERNOS que pueden cambiar
function Counter() {
  const [count, setCount] = useState(0);  // useState retorna [valor, setter]

  return (
    <div>
      <p>Contador: {count}</p>
      <button onClick={() => setCount(count + 1)}>+1</button>
    </div>
  );
}
```

### useState — el corazon de React

| Aspecto              | Explicacion                                                   |
|----------------------|---------------------------------------------------------------|
| `useState(0)`        | Declara estado con valor inicial 0                            |
| `[count, setCount]`  | Desestructuracion: valor actual + funcion para actualizar     |
| `setCount(5)`        | Cambia el valor y React RE-RENDERIZA el componente            |
| `setCount(prev => prev + 1)` | Forma funcional (segura si el nuevo valor depende del anterior) |

### Equivalencia con Handlebars

```handlebars
{{! Handlebars: estado viene del servidor, no cambia sin recargar }}
<p>Contador: {{count}}</p>
```

```tsx
// React: estado en el cliente, cambia sin recargar
const [count, setCount] = useState(0);
<p>Contador: {count}</p>
<button onClick={() => setCount(count + 1)}>+</button>
```

---

## 4. Ciclo de vida y efectos

En Handlebars no hay "ciclo de vida". La pagina se renderiza una vez en el servidor y se envia al cliente.

En React, los componentes tienen **ciclo de vida**: montaje, actualizacion, desmontaje.

```tsx
// useEffect = "ejecuta esto cuando el componente se monte o cuando cambien ciertos valores"
useEffect(() => {
  // Esto se ejecuta UNA VEZ al montar (array vacio)
  fetchProducts();

  // Opcional: return de limpieza (como destroy/unmount)
  return () => {
    console.log("Componente desmontado");
  };
}, []);  // ← dependencias: si algo cambia, se re-ejecuta

// Con dependencias:
  useEffect(() => {
    document.title = `Curso: ${course?.name}`;
  }, [course]);  // se ejecuta cada vez que course cambia
```

### Casos de uso comunes

```tsx
// 1. Cargar datos al montar
const [courses, setCourses] = useState<Course[]>([]);
useEffect(() => {
  api.getCourses().then(setCourses);
}, []);

// 2. Sincronizar con localStorage
useEffect(() => {
  localStorage.setItem("token", token);
}, [token]);

// 3. Limpiar suscripciones (WebSocket)
useEffect(() => {
  const socket = io();
  socket.on("products", setProducts);
  return () => socket.disconnect();  // limpieza al desmontar
}, []);
```

---

## 5. Context API

El Context es como tener **variables globales** pero controladas. Sirve para compartir datos entre muchos componentes sin pasarlos por props.

```tsx
// 1. Crear el contexto
interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (data: LoginRequest) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// 2. Proveer el contexto (envuelve la app)
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = async (data: LoginRequest) => {
    const res = await authService.login(data);
    localStorage.setItem("token", res.token);
    setUser(res.user);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// 3. Consumir el contexto (en cualquier componente)
function Navbar() {
  const { user, logout } = useContext(AuthContext)!;

  return (
    <nav>
      <span>{user?.fullName}</span>
      <button onClick={logout}>Salir</button>
    </nav>
  );
}
```

### Sin Context (lo que evitamos)

```tsx
// Sin Context, tendrias que pasar user por todos los niveles:
<App>
  <Layout user={user}>
    <Navbar user={user} onLogout={handleLogout} />
    <CoursesPage user={user} />
  </Layout>
</App>

// Con Context:
<App>
  <Layout>
    <Navbar />  {/* usa useContext adentro */}
    <CoursesPage />  {/* usa useContext adentro */}
  </Layout>
</App>
```

---

## 6. React Router

En Handlebars, la navegacion es del lado del servidor: cada click en un link recarga la pagina.

En React, el router vive en el cliente: cambia la URL sin recargar.

```tsx
// App.tsx — definicion de rutas
function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Rutas publicas */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Rutas protegidas por Layout (que autentica) */}
        <Route element={<ProtectedRoute />}>
  <Route element={<Layout />}>
    <Route path="/" element={<Navigate to="/courses" />} />
    <Route path="/profile" element={<ProfilePage />} />
    <Route path="/courses" element={<CoursesPage />} />
    <Route path="/my-enrollments" element={<EnrollmentPage />} />
    <Route path="/realtime-courses" element={
      <ProtectedRoute requiredRole="ADMIN">
        <RealTimeCoursesPage />
      </ProtectedRoute>
    } />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AuthProvider>
  );
}
```

### Navegacion programatica

```tsx
// En Handlebars: <a href="/login"> o window.location.href = "/login"

// En React: useNavigate()
const navigate = useNavigate();

const handleLogin = async () => {
  await login(data);
  navigate("/courses");  // sin recargar la pagina
};
```

---

## 7. Comunicacion con el backend

En Handlebars, el backend renderiza la vista y la envia al cliente (una sola peticion).

En React, el frontend y backend son aplicaciones separadas que se comunican via JSON.

### Axios (como fetch pero mejor)

```tsx
// api.ts — configuracion central
import axios from 'axios';

const api = axios.create({
  baseURL: '/api',  // Vite hace proxy a :8080
});

// Interceptor: agrega token a cada request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor: maneja errores globalmente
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

export default api;

// Uso en servicio:
export const getCourses = async (params: Record<string, unknown>) => {
  const { data } = await api.get('/courses', { params });
  return data;
};
```

### Proxy de Vite (desarrollo)

```ts
// vite.config.ts — evita CORS en desarrollo
export default defineConfig({
  server: {
    proxy: {
      '/api': 'http://localhost:8080',  // /api/* → localhost:8080/api/*
    },
  },
});
```

---

## 8. Bloques tipicos de codigo

### Peticion con estado de carga

```tsx
function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    courseService.getAll()
      .then(data => setCourses(data.content))  // JPA usa .content, no .docs
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Cargando...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <div className="course-grid">
      {courses.map(c => <CourseCard key={c.id} course={c} />)}
    </div>
  );
}
```

### Formulario con estado

```tsx
function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const { login } = useContext(AuthContext)!;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(form);
      navigate('/courses');
    } catch (err) {
      alert('Error al iniciar sesion');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={form.email}
        onChange={e => setForm({ ...form, email: e.target.value })}
        placeholder="Email"
        required
      />
      <input
        type="password"
        value={form.password}
        onChange={e => setForm({ ...form, password: e.target.value })}
        placeholder="Contrasena"
        required
      />
      <button type="submit">Ingresar</button>
    </form>
  );
}
```

### Lista con paginacion

```tsx
// Equivalente a {{#each courses}} + paginacion de Handlebars
function CourseGrid() {
  const [page, setPage] = useState(0);  // JPA usa base 0
  const [data, setData] = useState<PaginatedResponse<Course>>();

  useEffect(() => {
    courseService.getAll({ page, size: 6 }).then(setData);
  }, [page]);

  return (
    <>
      <div className="course-grid">
        {data?.content.map(c => (  // JPA usa .content, no .docs
          <CourseCard key={c.id} course={c} />
        ))}
      </div>
      <Pagination
        page={data?.number ?? 0}      // JPA usa .number (base 0)
        totalPages={data?.totalPages ?? 1}
        onPageChange={setPage}
      />
    </>
  );
}
```

---

## Resumen: Mentalidad React vs Handlebars

```handlebars
{{# Handlebars: el servidor hace todo, el cliente solo muestra }}
1. Navegas a /courses
2. Express recibe request
3. Express consulta BD
4. Express renderiza HTML con {{#each}}
5. Envia HTML al cliente
6. Cada interaccion = recarga completa
```

```tsx
// React: el servidor da datos, el cliente construye la UI
// 1. Navegas a /courses (sin recargar)
// 2. React renderiza CoursesPage (vacio)
// 3. useEffect: fetch a GET /api/courses
// 4. Spring Boot devuelve JSON
// 5. React actualiza el state (courses)
// 6. React RE-RENDERIZA solo la parte que cambio
// 7. Siguientes interacciones = solo llamadas API, sin recargar
```

**La gran diferencia:** Handlebars renderiza UNA VEZ en el servidor. React renderiza MUCHAS VECES en el cliente, cada vez que el state cambia.
