# template_spring-react-oracle

**Plantilla fullstack Spring Boot + React + TypeScript — con Oracle/JPA en vez de MongoDB, dominio escolar abstracto (Cursos e Inscripciones)**

Este proyecto es una plantilla fullstack que traduce el patron de `template_express-layered` (Express + Handlebars + MongoDB) a Spring Boot (Java), React (TypeScript), Oracle/JPA, STOMP, Spring Security y todo el ecosistema JVM. En vez del clasico ecommerce con Productos, usamos un dominio escolar abstracto de **Cursos e Inscripciones** para mostrar relaciones `@OneToMany` y `@ManyToOne` con JPA.

---

## Indice

1. [Estructura del proyecto](#1-estructura-del-proyecto)
2. [Stack tecnologico](#2-stack-tecnologico)
3. [Requisitos previos](#3-requisitos-previos)
4. [Instalacion y ejecucion](#4-instalacion-y-ejecucion)
5. [Backend: Spring Boot](#5-backend-spring-boot)
   - 5.1 Arquitectura por capas
   - 5.2 Comparacion con Express
   - 5.3 Autenticacion JWT + Spring Security
   - 5.4 WebSocket con STOMP
   - 5.5 Endpoints de la API
6. [Frontend: React + TypeScript](#6-frontend-react--typescript)
   - 6.1 Arquitectura de componentes
   - 6.2 Comparacion con Handlebars
   - 6.3 Context API y hooks
   - 6.4 Comunicacion con el backend
   - 6.5 Rutas del frontend
7. [WebSocket en tiempo real](#7-websocket-en-tiempo-real)
8. [Como agregar una nueva entidad](#8-como-agregar-una-nueva-entidad)
9. [Como limpiar la plantilla](#9-como-limpiar-la-plantilla)
10. [Documentacion y guias](#10-documentacion-y-guias)
11. [Roadmap de aprendizaje](#11-roadmap-de-aprendizaje)
12. [Oracle vs MongoDB — Mapa de traduccion](#12-oracle-vs-mongodb--mapa-de-traduccion)

---

## 1. Estructura del proyecto

```
template_spring-react-oracle/
├── backend/                              # Spring Boot (Java 17+)
│   ├── pom.xml                           # Maven — como package.json pero para Java
│   ├── guia_spring_boot.md               # Guia especifica de Spring Boot
│   └── src/
│       ├── main/
│       │   ├── java/com/template/oracle/
│       │   │   ├── OracleApplication.java       # Entry point (como app.js)
│       │   │   ├── config/                      # Seguridad, WebSocket, CORS, excepciones
│       │   │   ├── controller/                  # REST controllers (como routes)
│       │   │   ├── service/                     # Logica de negocio (como services/)
│       │   │   ├── repository/                  # Acceso a Oracle via JPA (como DAOs)
│       │   │   ├── model/                       # Entidades JPA (como Mongoose models)
│       │   │   ├── dto/                         # Data Transfer Objects
│       │   │   ├── security/                    # Filtro JWT + UserDetailsService
│       │   │   └── websocket/                   # WebSocket handler STOMP
│       │   └── resources/
│       │       ├── application.properties       # Variables de entorno
│       │       └── application-example.properties
│       └── test/
├── frontend/                             # React + TypeScript (Vite)
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── guia_react_typescript.md
│   └── src/
│       ├── main.tsx                      # Entry point (como app.js del front)
│       ├── App.tsx                       # Router principal
│       ├── types/                        # Interfaces TypeScript
│       ├── services/                     # Axios API calls (como fetch en JS)
│       ├── context/                      # AuthContext (como variable global)
│       ├── hooks/                        # Custom hooks (useSocket)
│       ├── components/                   # Componentes reutilizables
│       ├── pages/                        # Paginas de la aplicacion
│       └── styles/                       # CSS global
├── Util_Docs/                            # GUIA ESENCIAL para aprender el stack
│   ├── guia_comandos.md                  # Comandos Maven/npm vs npm/node
│   ├── guia_java_para_js.md              # Java para devs JS
│   ├── guia_typescript_para_js.md        # TypeScript para devs JS
│   ├── guia_spring_boot_estructura.md
│   ├── guia_react_estructura.md
│   ├── guia_arquitectura_comparada.md
│   ├── guia_jpa_vs_mongodb.md            # Comparacion JPA vs MongoDB
│   └── codigo_comentado/                 # Archivos clave altamente comentados
├── .gitignore
├── .env.example
└── README.md
```

**Diferencias clave con Express:**

| Express-layered          | Spring-react-oracle                    |
|--------------------------|----------------------------------------|
| Todo en `src/`           | Dividido en `backend/` y `frontend/`  |
| `src/app.js`             | `backend/` (Spring Boot) + `frontend/` (Vite) |
| `src/views/`             | `frontend/src/pages/` + `components/` |
| Un solo `package.json`   | `pom.xml` (backend Maven) + `package.json` (frontend npm) |
| `src/dao/`               | `backend/repository/` + `model/`     |

---

## 2. Stack tecnologico

Cada tecnologia de Express tiene un equivalente directo en este stack. La tabla siguiente es tu mapa de traduccion mental:

| Aspecto                | Express (conocido)        | Spring Boot (nuevo)               |
|------------------------|---------------------------|-----------------------------------|
| Lenguaje               | JavaScript (Node.js)      | Java 17+                          |
| Runtime                | Node.js                   | JVM (Java Virtual Machine)        |
| Gestor de dependencias | npm                       | Maven                             |
| Entry point            | `src/app.js`              | `OracleApplication.java`          |
| Servidor HTTP          | Express `app.listen()`    | Tomcat embebido (Spring Boot)     |
| Routing                | `express.Router()`        | `@RestController` + `@RequestMapping` |
| Base de datos          | Mongoose                  | Spring Data JPA + Oracle          |
| Autenticacion          | Passport + JWT            | Spring Security + JWT             |
| Tiempo real            | Socket.IO                 | STOMP + SockJS                    |
| Frontend               | Handlebars (SSR)          | React (SPA) + TypeScript          |
| Tipos                  | JS vanilla / JSDoc        | TypeScript (frontend) + Java (backend) |
| Archivo de config      | `package.json`            | `pom.xml` (Maven)                 |
| Variables de entorno   | `process.env` + dotenv    | `application.properties`          |
| Testing                | Mocha / Jest              | JUnit + Spring Boot Test          |

---

## 3. Requisitos previos

- **Java 17+ JDK** — Descargar de [Adoptium](https://adoptium.net/) u OpenJDK. Verificar con `java --version`.
- **Node.js 18+** — `node --version`. Necesario para el frontend React.
- **Oracle Database** — Corriendo en `localhost:1521:XE` (o remoto via URL). Necesitas una instancia de Oracle Database Express Edition (u otra edicion) accesible.
- **Maven** — Puedes instalarlo globalmente o usar el wrapper `mvnw` incluido.
- **VS Code** con extensiones recomendadas:
  - **Extension Pack for Java** (vscjava.vscode-java-pack)
  - **Spring Boot Extension Pack** (vmware.vscode-boot-dev-pack)
  - **TypeScript + JavaScript** (ms-vscode.vscode-typescript-next)

> **Nota para el dev de JS:** Si solo tienes Node.js instalado, vas a necesitar agregar Java y Maven. Pensa en Java como "el npm de los lenguajes compilados" — pero en vez de interpretar el codigo, lo compila a bytecode que corre en la JVM.

### Preparar Oracle

Necesitas crear un usuario/schema en Oracle para la aplicacion:

```sql
-- Conectate como SYSTEM o SYS
CREATE USER template_user IDENTIFIED BY "Template2024!";
GRANT CONNECT, RESOURCE, CREATE SESSION TO template_user;
-- (Opcional) Para secuencias:
GRANT CREATE SEQUENCE TO template_user;
```

Luego configura `application.properties` con las credenciales de ese usuario.

---

## 4. Instalacion y ejecucion

### 4.1 Configurar base de datos Oracle

Antes de arrancar, asegurate de tener Oracle corriendo y configura las credenciales en `backend/src/main/resources/application.properties` (copia desde `application-example.properties` si es la primera vez):

```properties
spring.datasource.url=jdbc:oracle:thin:@localhost:1521:XE
spring.datasource.username=template_user
spring.datasource.password=Template2024!
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.OracleDialect
```

### 4.2 Iniciar la aplicacion

```bash
# ---------- BACKEND (Spring Boot) ----------
cd backend

# Descarga dependencias (como npm install)
mvn clean install

# Inicia el servidor en http://localhost:8080
mvn spring-boot:run

# ---------- FRONTEND (React + Vite) ----------
# En OTRA terminal (o terminal dividida)
cd frontend

npm install
npm run dev    # Inicia Vite en http://localhost:5173
```

### Como funciona el proxy de Vite

Cuando el frontend en `localhost:5173` hace un fetch a `/api/courses`, Vite redirige la peticion a `localhost:8080` (el backend). Esto evita errores de CORS en desarrollo. La configuracion vive en `frontend/vite.config.ts`:

```ts
server: {
  port: 5173,
  proxy: {
    '/api': 'http://localhost:8080',    // API REST
    '/ws': { target: 'http://localhost:8080', ws: true }, // WebSocket
  },
},
```

En produccion, el frontend compilado se sirve desde el mismo Spring Boot (o desde un CDN), y el proxy no es necesario.

### Maven vs npm (tabla comparativa)

| Accion                | npm                          | Maven                          |
|-----------------------|------------------------------|--------------------------------|
| Instalar dependencias | `npm install`                | `mvn clean install`            |
| Agregar dependencia   | `npm install express`        | Agregar `<dependency>` en `pom.xml` |
| Iniciar servidor      | `npm run dev`                | `mvn spring-boot:run`          |
| Compilar/Build        | `npm run build`              | `mvn package`                  |
| Archivo de config     | `package.json`               | `pom.xml`                      |
| Lock file             | `package-lock.json`          | `pom.xml` (resuelve versiones) |

---

## 5. Backend: Spring Boot

### 5.1 Arquitectura por capas

El backend sigue EXACTAMENTE la misma arquitectura por capas que `template_express-layered`. La unica diferencia es que Spring Boot ENFORZA las reglas mediante tipos y anotaciones (no depende de la disciplina del desarrollador).

```
Cliente (React / Postman)
    │
    ▼
┌────────────────────────────────┐
│      @RestController           │  ← Equivalente a routes/ + controllers/
│  CourseController.java         │
│  Recibe HTTP, valida params    │
│  Delega a Service              │
└───────────┬────────────────────┘
            │
            ▼
┌────────────────────────────────┐
│      @Service                  │  ← Equivalente a repositories/
│  CourseService.java            │
│  Logica de negocio, reglas     │
│  Orquesta repositorios         │
└───────────┬────────────────────┘
            │
            ▼
┌────────────────────────────────┐
│      @Repository               │  ← Equivalente a DAOs/
│  CourseRepository.java         │
│  (interface extends            │
│   JpaRepository)               │
│  CRUD automatico + queries     │
└───────────┬────────────────────┘
            │
            ▼
┌────────────────────────────────┐
│      @Entity                   │  ← Equivalente a Mongoose models/
│  Course.java                   │
│  Mapea la tabla Oracle         │
└────────────────────────────────┘
```

**Inyeccion de dependencias:** En Express, cada capa importa manualmente la siguiente con `import`/`require`. En Spring Boot, el framework INYECTA automaticamente las dependencias via el constructor. Mira `CourseController`:

```java
// Spring Boot: el framework pasa el CourseService ya creado
public CourseController(CourseService courseService) {
    this.courseService = courseService;
}
```

En Express, tendrias que hacer:

```js
// Express: importas y creas manualmente
import { courseService } from '../repositories/courseRepository.js';
```

Spring llama a esto **Inversion de Control (IoC)**: en vez de que tu codigo busque sus dependencias, el framework se las entrega.

### 5.2 Comparacion con Express

| Concepto Express                | Equivalente Spring Boot                        |
|---------------------------------|------------------------------------------------|
| `app.js`                        | `OracleApplication.java` + clases `@Bean`      |
| `app.get("/api/courses", ...)`  | `@GetMapping("/api/courses")` en `@RestController` |
| `router.post("/", auth, fn)`    | `@PostMapping` + `@PreAuthorize("hasRole('ADMIN')")` |
| `req.body`                      | `@RequestBody` (parametro del metodo)          |
| `req.params.id`                 | `@PathVariable Long id`                        |
| `req.query.page`                | `@RequestParam(defaultValue = "0") int page`   |
| `res.json({ data })`            | `return ResponseEntity.ok(data)`               |
| `next(err)`                     | `throw new IllegalArgumentException("msg")`    |
| `middleware (auth)`             | `JwtAuthFilter` (filtro global)                |
| `middleware (error handler)`    | `@ControllerAdvice` + `@ExceptionHandler`      |
| `try/catch` en cada handler     | `GlobalExceptionHandler` centralizado          |
| `process.env.PORT`              | `@Value("${server.port}")` o `application.properties` |

**Ejemplo concreto: obtener curso por ID**

```js
// Express
router.get("/:cid", async (req, res, next) => {
    try {
        const course = await courseRepository.getByID(req.params.cid);
        res.json({ status: "success", payload: course });
    } catch (err) {
        next(err);
    }
});
```

```java
// Spring Boot
@GetMapping("/{id}")
public ResponseEntity<CourseDTO> getCourseById(@PathVariable Long id) {
    return ResponseEntity.ok(courseService.getCourseById(id));
    // Si hay error, GlobalExceptionHandler lo captura
}
```

Nota que en Spring NO hay `try/catch` — si el servicio lanza `IllegalArgumentException`, el `GlobalExceptionHandler` lo transforma en un HTTP 400 automaticamente.

### 5.3 Autenticacion JWT + Spring Security

En Express usabas Passport con estrategia JWT: configurarias `passport.use(new JWTStrategy(...))`, luego aplicabas `authenticate('jwt', ...)` como middleware en las rutas protegidas.

En Spring Boot, el flujo es similar pero con nombres diferentes:

```
1. LOGIN:
   POST /api/auth/login
   AuthController recibe email+password
   → AuthenticationManager.authenticate()
   → UserDetailsServiceImpl carga usuario de Oracle via JPA
   → JwtService.generateToken() crea el token
   → Devuelve { token, user }

2. REQUESTS SUBSIGUIENTES:
   Header: Authorization: Bearer <token>
   → JwtAuthFilter (filtro global) extrae el token
   → Valida firma + fecha con JwtService
   → Carga UserDetails y lo mete en SecurityContextHolder
   → El controlador puede acceder al usuario autenticado

3. AUTORIZACION POR ROL:
   @PreAuthorize("hasRole('ADMIN')")
   → Spring Security verifica que el rol incluya "ROLE_ADMIN"
   → Si no, responde 403 Forbidden
```

**Donde vive cada pieza:**

| Express                    | Spring Boot                            |
|----------------------------|----------------------------------------|
| `passport.config.js`       | `SecurityConfig.java`                  |
| `JWTStrategy`              | `JwtAuthFilter.java`                   |
| `generateToken()`          | `JwtService.java`                      |
| `auth.middleware.js`       | `JwtAuthFilter.shouldNotFilter()`      |
| `authorize("admin")`       | `@PreAuthorize("hasRole('ADMIN')")`    |
| `bcrypt.compare()`         | `BCryptPasswordEncoder.matches()`      |

**Rutas publicas vs protegidas:** En `SecurityConfig.java`:

```java
.authorizeHttpRequests(auth -> auth
    .requestMatchers("/api/auth/register", "/api/auth/login").permitAll()
    .requestMatchers(GET, "/api/courses/**").permitAll()
    .requestMatchers("/ws/**").permitAll()
    .anyRequest().authenticated()
)
```

Esto es equivalente a lo que harías en Express con:
```js
router.post("/api/auth/login", (req, res) => { ... }); // sin middleware
router.get("/api/courses", (req, res) => { ... });      // sin middleware
router.post("/api/courses", authMiddleware, adminMiddleware, (req, res) => { ... });
```

### 5.4 WebSocket con STOMP

En Express usabas Socket.IO directamente: `io.on("connection", (socket) => { ... })`. En Spring Boot se usa **STOMP** (Simple Text Oriented Messaging Protocol), un protocolo a nivel de aplicacion que corre sobre WebSocket.

**Configuracion en `WebSocketConfig.java`:**

```java
registry.addEndpoint("/ws").withSockJS();  // Endpoint de conexion
config.enableSimpleBroker("/topic");        // Prefijo para broadcasts
config.setApplicationDestinationPrefixes("/app");  // Prefijo para mensajes entrantes
```

Esto significa:
- El cliente se conecta a `http://localhost:8080/ws` via SockJS
- Para enviar un mensaje: envía a `/app/courses/create`
- Para recibir broadcasts: se suscribe a `/topic/courses`

**Handler en `CourseWebSocketHandler.java`:**

```java
@MessageMapping("/courses/create")
@SendTo("/topic/courses")
public CourseDTO createCourse(@Payload CourseDTO data, SimpMessageHeaderAccessor headerAccessor) {
    checkAdminRole(headerAccessor); // Verifica rol via JWT
    return courseService.createCourse(data); // Retorna el curso creado
}
```

Comparacion con Socket.IO:

```js
// Socket.IO (Express)
socket.on("createCourse", async (data) => {
    const course = await courseRepository.create(data);
    io.emit("publishCourses", courses);
});

socket.on("deleteCourse", async (id) => {
    await courseRepository.delete(id);
    io.emit("publishCourses", courses);
});
```

```java
// STOMP (Spring Boot)
@MessageMapping("/courses/create")   // Equivale a socket.on("createCourse")
@SendTo("/topic/courses")            // Equivale a io.emit("topic", data)
public CourseDTO createCourse(...) { ... }
```

### 5.5 Endpoints de la API

Todas las rutas devuelven JSON con formato directo: `{ id, title, ... }` o `{ error, message }` en caso de error (manejado por `GlobalExceptionHandler`).

#### Autenticacion (`/api/auth`)

| Metodo | Ruta                 | Auth         | Descripcion                          |
|--------|----------------------|--------------|--------------------------------------|
| POST   | `/api/auth/register` | No           | Registro: firstName, lastName, email, age, password |
| POST   | `/api/auth/login`    | No           | Login: email, password → { token, user } |
| GET    | `/api/auth/me`       | JWT          | Obtener usuario del token actual      |
| POST   | `/api/auth/logout`   | No           | Cerrar sesion (solo OK, stateless)    |
| POST   | `/api/auth/forgot-password` | No    | Solicitar reset de contrasena         |
| POST   | `/api/auth/reset-password`  | No    | Resetear contrasena con token         |
| GET    | `/api/auth/users`    | JWT + ADMIN  | Listar todos los usuarios             |
| DELETE | `/api/auth/users/{id}` | JWT + ADMIN | Eliminar usuario                     |

#### Cursos (`/api/courses`)

| Metodo | Ruta                   | Auth         | Descripcion                          |
|--------|------------------------|--------------|--------------------------------------|
| GET    | `/api/courses`         | No           | Lista paginada con filtro por nombre  |
| GET    | `/api/courses/{id}`    | No           | Obtener curso por ID                  |
| POST   | `/api/courses`         | JWT + ADMIN  | Crear curso                           |
| PUT    | `/api/courses/{id}`    | JWT + ADMIN  | Actualizar curso                      |
| DELETE | `/api/courses/{id}`    | JWT + ADMIN  | Eliminar curso                        |

**Parametros GET `/api/courses`:**

| Parametro | Tipo   | Default | Descripcion                           |
|-----------|--------|---------|---------------------------------------|
| `page`    | int    | 0       | Numero de pagina (0-indexed!)         |
| `size`    | int    | 10      | Cantidad por pagina                   |
| `sort`    | String | title   | Campo por ordenar (asc/desc)          |
| `name`    | String | null    | Filtrar por nombre (LIKE)             |

#### Inscripciones (`/api/enrollments`)

| Metodo | Ruta                          | Auth         | Descripcion                          |
|--------|-------------------------------|--------------|--------------------------------------|
| GET    | `/api/enrollments/my`         | JWT          | Mis inscripciones                    |
| GET    | `/api/enrollments/course/{courseId}` | JWT + ADMIN | Inscripciones de un curso |
| POST   | `/api/enrollments`            | JWT          | Inscribirse a un curso               |
| DELETE | `/api/enrollments/{id}`       | JWT          | Cancelar inscripcion                 |

> **Nota sobre paginacion:** En Express usabas `page` comenzando en 1. JPA con Spring Data usa paginacion 0-indexed. El frontend en `CoursesPage.tsx` maneja esta diferencia.

---

## 6. Frontend: React + TypeScript

### 6.1 Arquitectura de componentes

El frontend es una **SPA (Single Page Application)** — una sola pagina HTML (`index.html`) y JavaScript que maneja todo el routing del lado del cliente. Esto es radicalmente diferente a Handlebars, donde cada `res.render()` generaba HTML completo en el servidor.

```
┌────────────────────────────────────────┐
│           main.tsx                      │
│    Punto de entrada: ReactDOM.createRoot│
│    Renderiza <App /> dentro de          │
│    <BrowserRouter>                      │
└────────────┬───────────────────────────┘
             │
             ▼
┌────────────────────────────────────────┐
│           App.tsx                       │
│    Define RUTAS (react-router-dom v6)   │
│    Envuelve en <AuthProvider>           │
│    Layout con <Outlet />                │
└────────────┬───────────────────────────┘
             │
     ┌───────┴──────────┐
     ▼                  ▼
┌──────────┐    ┌──────────────┐
│  Pages   │    │ Components   │
│ (rutas)  │    │ (reutiliz)   │
│          │    │              │
│ Login    │    │ Navbar       │
│ Register │    │ Layout       │
│ Courses  │    │ CourseCard   │
│ Profile  │    │ Pagination   │
│ Enroll   │    │ ProtectedRoute│
│ RealTime │    └──────────────┘
│ NotFound │
└────┬─────┘
     │
     ▼
┌──────────────┐
│  services/   │ ← Axios → API REST
│  context/    │ ← AuthContext
│  hooks/      │ ← useSocket
└──────────────┘
```

### 6.2 Comparacion con Handlebars

Si venias de Express con Handlebars, React te va a resultar extraño al principio. La diferencia fundamental: en Handlebars el servidor arma el HTML y lo manda al navegador (SSR). En React, el servidor solo manda datos JSON y el navegador arma el HTML.

| Handlebars (SSR)                      | React (SPA)                              |
|---------------------------------------|------------------------------------------|
| `res.render("profile", { user })`     | Componente recibe `user` como prop        |
| `{{#each products}} <li>{{title}}</li> {{/each}}` | `courses.map(c => <CourseCard course={c} />)` |
| Cada click → request HTTP → recarga pagina | Navegacion sin recargar (react-router)   |
| Estado en session del servidor        | Estado en Context + localStorage          |
| `{{#if user}} <p>Hola {{user.name}}</p> {{/if}}` | `{user && <p>Hola {user.fullName}</p>}`  |
| CSS global + Bootstrap                | CSS modules / CSS global + componentes    |
| El HTML se genera en el servidor      | El HTML se genera en el navegador         |

**Ejemplo concreto: Pagina de cursos**

```handlebars
{{! Handlebars }}
{{#each courses}}
<div class="course-card">
    <h3>{{title}}</h3>
    <p>{{description}}</p>
    <span>${{price}}</span>
</div>
{{/each}}
```

```tsx
// React
{courses.map(course => (
    <CourseCard key={course.id} course={course} />
))}

// Y CourseCard es:
function CourseCard({ course }: { course: Course }) {
    return (
        <div className="course-card">
            <h3>{course.title}</h3>
            <p>{course.description}</p>
            <span>{course.instructor}</span>
        </div>
    );
}
```

La diferencia sutil pero IMPORTANTE: en Handlebars usas un bucle dentro del template. En React usas el metodo `.map()` de JavaScript. React no tiene su propio lenguaje de templates — todo es JavaScript.

### 6.3 Context API y hooks

**Context API** reemplaza lo que en Express eran variables globales o datos inyectados en las vistas. Piensa en `AuthContext` como un `res.locals.user` pero disponible en TODA la aplicacion del lado del cliente sin tener que pasarlo como prop por cada componente.

```tsx
// context/AuthContext.tsx
export function AuthProvider({ children }) {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState(() => localStorage.getItem('token'));

    const login = async (data: LoginRequest) => {
        const response = await authService.login(data);
        localStorage.setItem('token', response.token);
        setToken(response.token);
        setUser(response.user);
        // Redirige segun rol
        if (response.user.role === 'ADMIN') navigate('/realtime-courses');
        else navigate('/courses');
    };

    return (
        <AuthContext.Provider value={{ user, token, login, /* ... */ }}>
            {children}
        </AuthContext.Provider>
    );
}
```

Cualquier componente hijo puede acceder al contexto con:

```tsx
const { user, logout } = useContext(AuthContext);
// Ahora user tiene firstName, email, role, etc.
```

**Custom hooks:** Son funciones que encapsulan logica reutilizable. `useSocket.ts` abstrae toda la complejidad de WebSocket:

```tsx
// hooks/useSocket.ts
export function useSocket() {
    const socketRef = useRef<Socket | null>(null);

    useEffect(() => {
        const socket = io('/ws', { auth: { token } });
        socketRef.current = socket;
        return () => socket.disconnect(); // Limpieza al desmontar
    }, []);

    return {
        onCourseUpdate: (cb) => socketRef.current?.on('courseUpdate', cb),
        emitCreateCourse: (data) => socketRef.current?.emit('createCourse', data),
    };
}

// Uso en un componente:
const socket = useSocket();
socket.onCourseUpdate((course) => setCourses(prev => [...prev, course]));
```

### 6.4 Comunicacion con el backend

El frontend se comunica con el backend mediante **Axios** (como `fetch` pero con esteroides). Hay una instancia centralizada en `services/api.ts` que:

1. Pone `baseURL: '/api'` (el proxy de Vite lo redirige a `:8080`)
2. Agrega automaticamente el header `Authorization: Bearer <token>` a cada request (via interceptor)
3. Si recibe un 401, limpia el token y redirige a `/login`

```ts
// services/api.ts
const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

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

Los servicios (`authService.ts`, `courseService.ts`) son wrappers tipados sobre `api`:

```ts
// services/courseService.ts
export const getCourses = async (params) => {
    const response = await api.get<PaginatedResponse<Course>>('/courses', { params });
    return response.data;
};
```

### 6.5 Rutas del frontend

El enrutamiento usa `react-router-dom` v6. No hay rutas de servidor (como en Express) — todo es client-side.

| Ruta                    | Componente             | Auth         | Rol    | Descripcion                        |
|-------------------------|------------------------|--------------|--------|------------------------------------|
| `/login`                | `LoginPage`            | No           | —      | Formulario de inicio de sesion     |
| `/register`             | `RegisterPage`         | No           | —      | Formulario de registro             |
| `/`                     | `HomeRedirect`         | JWT          | —      | Redirige segun rol                 |
| `/courses`              | `CoursesPage`          | JWT          | —      | Listado paginado de cursos         |
| `/my-enrollments`       | `EnrollmentPage`       | JWT          | —      | Mis inscripciones                  |
| `/realtime-courses`     | `RealTimeCoursesPage`  | JWT + ADMIN  | ADMIN | Gestion WebSocket de cursos        |
| `/profile`              | `ProfilePage`          | JWT          | —      | Datos del usuario autenticado      |
| `*`                     | `NotFoundPage`         | No           | —      | Pagina 404                         |

**Proteccion de rutas:** El componente `ProtectedRoute` verifica que exista token en localStorage y que el usuario tenga el rol necesario. Es como el middleware `authenticateCurrent` de Express, pero del lado del cliente:

```tsx
<Route
    path="/realtime-courses"
    element={
        <ProtectedRoute requiredRole="ADMIN">
            <RealTimeCoursesPage />
        </ProtectedRoute>
    }
/>
```

---

## 7. WebSocket en tiempo real

Esta plantilla incluye WebSocket para la pagina de administracion de cursos en tiempo real (equivalente a la vista `realTimeProducts.handlebars` del template Express).

### Flujo completo

```
1. Cliente se conecta a /ws via Socket.IO
   → Envia token JWT en auth
   → Backend establece canal STOMP

2. ADMIN crea curso desde el formulario:
   → useSocket.emitCreateCourse(data)
   → Socket.IO emite "createCourse" al servidor
   → CourseWebSocketHandler recibe en @MessageMapping("/courses/create")
   → Crea curso via CourseService
   → Envia resultado a @SendTo("/topic/courses")

3. Todos los clientes conectados reciben "courseUpdate"
   → useSocket.onCourseUpdate actualiza la lista
   → El nuevo curso aparece sin recargar la pagina
```

### Stack de WebSocket

| Express                  | Spring Boot                       |
|--------------------------|-----------------------------------|
| Socket.IO (libreria)     | STOMP (protocolo) + SockJS        |
| `io = require('socket.io')` | `spring-boot-starter-websocket` |
| `io.on("connection", cb)`  | `WebSocketConfig` + `@Controller` con `@MessageMapping` |
| `socket.emit("event", data)` | `simpMessagingTemplate.convertAndSend("/topic/x", data)` |
| `socket.on("event", cb)` | `@SendTo("/topic/x")`             |

### El hook useSocket

El frontend abstrae toda la complejidad en `hooks/useSocket.ts`. El componente `RealTimeCoursesPage` solo se preocupa de:

```tsx
const socket = useSocket();

// Escuchar eventos
socket.onCourseUpdate((course) => { /* actualizar lista */ });
socket.onCourseDeleted((id) => { /* filtrar curso */ });

// Emitir eventos
socket.emitCreateCourse(formData);
socket.emitDeleteCourse(courseId);
```

---

## 8. Como agregar una nueva entidad

La plantilla incluye dos entidades funcionales: **Course** y **User**, ademas de **Enrollment** como relacion. Para agregar una nueva (ej. `Category`), segui el mismo patron en backend y frontend.

### Backend (Java)

**Paso 1: Modelo** — `backend/src/main/java/com/template/oracle/model/Category.java`

```java
package com.template.oracle.model;

import jakarta.persistence.*;

@Entity
@Table(name = "CATEGORIES")
public class Category {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "cat_seq")
    @SequenceGenerator(name = "cat_seq", sequenceName = "CATEGORY_SEQ", allocationSize = 1)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    private String description;

    public Category() {}
    // Getters y setters...
}
```

> **Equivalente Express:** Un schema de Mongoose en `src/dao/models/categoryModel.js`.

> **Novedad JPA:** Usamos `@SequenceGenerator` para que Oracle genere IDs numericos autoincrementales. En MongoDB los IDs eran `String` autogenerados.

**Paso 2: Repositorio** — `repository/CategoryRepository.java`

```java
package com.template.oracle.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.template.oracle.model.Category;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    // Los metodos CRUD vienen automaticos!
    // Agrega queries personalizadas si necesitas:
    // Optional<Category> findByName(String name);
}
```

> **Equivalente Express:** Un DAO en `src/dao/categoryManager.js` que extiende `MongoDAO`.

**Paso 3: Servicio** — `service/CategoryService.java`

```java
package com.template.oracle.service;

import java.util.List;
import org.springframework.stereotype.Service;
import com.template.oracle.model.Category;
import com.template.oracle.repository.CategoryRepository;

@Service
public class CategoryService {
    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public List<Category> getAll() {
        return categoryRepository.findAll();
    }

    public Category create(Category category) {
        return categoryRepository.save(category);
    }
}
```

> **Equivalente Express:** Un repositorio en `src/repositories/categoryRepository.js`.

**Paso 4: DTO** (opcional, recomendado) — `dto/CategoryDTO.java` similar a `CourseDTO.java`.

**Paso 5: Controlador** — `controller/CategoryController.java`

```java
@RestController
@RequestMapping("/api/categories")
public class CategoryController {
    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @GetMapping
    public ResponseEntity<List<Category>> getAll() {
        return ResponseEntity.ok(categoryService.getAll());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Category> create(@RequestBody Category category) {
        return ResponseEntity.ok(categoryService.create(category));
    }
}
```

> **Equivalente Express:** Un router en `src/routes/categoryRouter.js` y controller en `src/controllers/categoryController.js`.

### Frontend (React + TypeScript)

**Paso 6: Tipo** — `frontend/src/types/index.ts`

```ts
export interface Category {
    id: number;
    name: string;
    description: string;
}
```

> Nota: En MongoDB los IDs eran `string`. En Oracle con JPA son `number` (Long).

**Paso 7: Servicio** — `frontend/src/services/categoryService.ts`

```ts
import api from './api';
import type { Category } from '../types';

export const getCategories = async () => {
    const response = await api.get<Category[]>('/categories');
    return response.data;
};

export const createCategory = async (data: Partial<Category>) => {
    const response = await api.post<Category>('/categories', data);
    return response.data;
};
```

**Paso 8: Componente o Pagina** — por ejemplo, `CategoryList.tsx` o agrega categorias a una pagina existente.

**Paso 9: Ruta** (si es pagina nueva) — en `App.tsx`:

```tsx
import CategoriesPage from './pages/CategoriesPage';

// Dentro de <Routes>
<Route path="/categories" element={<ProtectedRoute requiredRole="ADMIN"><CategoriesPage /></ProtectedRoute>} />
```

---

## 9. Como limpiar la plantilla

Cuando uses esta plantilla para un proyecto real, elimina el codigo de ejemplo que no necesites.

### Seguro de eliminar (no afecta estructura base)

- **Paginas de ejemplo:** `LoginPage.tsx`, `RegisterPage.tsx`, `CoursesPage.tsx`, `EnrollmentPage.tsx`, `ProfilePage.tsx`, `RealTimeCoursesPage.tsx`, `NotFoundPage.tsx` — si no las usas, borralas y actualiza las rutas en `App.tsx`.
- **Componentes asociados:** `CourseCard.tsx`, `Pagination.tsx` — si no usas cursos.
- **Servicios especificos:** `courseService.ts`, `enrollmentService.ts`, `authService.ts` (si reemplazas auth por otro metodo).
- **Modelos de ejemplo:** `Course.java`, `Enrollment.java`, `User.java` — si tu entidad es otra.
- **WebSocket handler:** `CourseWebSocketHandler.java`, `WebSocketConfig.java` — si no necesitas tiempo real.

### Con cuidado (afecta funcionalidad)

- **Auth:** Si eliminas `AuthContext.tsx`, `authService.ts`, `JwtAuthFilter.java`, `SecurityConfig.java`, toda la app pierde autenticacion.
- **Email:** `EmailService.java` — si no envias correos, podes borrarlo, pero manten la interfaz.
- **DTOs especificos:** `CourseDTO.java`, `EnrollmentDTO.java`, `UserDTO.java`, etc. — si eliminas la entidad, elimina su DTO.

### No eliminar (estructura base)

- `OracleApplication.java` — entry point del backend.
- `application.properties` o `application-example.properties` — configuracion de entorno.
- `pom.xml` — definicion de dependencias Maven.
- `GlobalExceptionHandler.java` — manejo de errores centralizado.
- `CorsConfig.java` — necesario para desarrollo cross-origin.
- `api.ts` — instancia Axios base con interceptors.

---

## 10. Documentacion y guias

El proyecto incluye **guias detalladas** en cada capa para que aprendas mientras codeas. Son el recurso principal para entender el "por que" detras de cada decision.

| Archivo                                             | Contenido                                        |
|-----------------------------------------------------|--------------------------------------------------|
| `Util_Docs/guia_java_para_js.md`                    | Java para devs JS: tipos, clases, interfaces     |
| `Util_Docs/guia_typescript_para_js.md`              | TypeScript para devs JS: tipos, genericos, TSX   |
| `Util_Docs/guia_comandos.md`                        | Maven vs npm: comandos equivalentes              |
| `Util_Docs/guia_spring_boot_estructura.md`          | Anatomia de un proyecto Spring Boot              |
| `Util_Docs/guia_react_estructura.md`                | Anatomia de un proyecto React + Vite             |
| `Util_Docs/guia_arquitectura_comparada.md`          | Arquitectura por capas: Express vs Spring Boot   |
| `Util_Docs/guia_jpa_vs_mongodb.md`                  | JPA vs MongoDB: diferencias clave                |
| `Util_Docs/codigo_comentado/`                       | Archivos clave con comentarios ultra detallados  |
| `backend/guia_spring_boot.md`                       | Spring Boot spec: anotaciones, IoC, config       |
| `backend/config/guia_seguridad.md`                  | Spring Security: filtros, roles, JWT             |
| `backend/controller/guia_controladores.md`          | REST controllers: @RestController, anotaciones   |
| `backend/service/guia_servicios.md`                 | @Service: logica de negocio, DI                  |
| `backend/repository/guia_repositorios.md`           | Spring Data: JpaRepository, consultas JPQL       |
| `backend/model/guia_modelos.md`                     | @Entity: modelos, relaciones JPA, secuencias     |
| `backend/dto/guia_dtos.md`                          | DTOs: separacion capa API de capa persistencia   |
| `frontend/guia_react_typescript.md`                 | React + TS: componentes, props, estados          |
| `frontend/components/guia_componentes.md`           | Componentes: composicion, reutilizacion          |
| `frontend/context/guia_contexto.md`                 | Context API vs props drilling                    |
| `frontend/hooks/guia_hooks.md`                      | Custom hooks: useState, useEffect, useRef        |
| `frontend/services/guia_servicios_frontend.md`      | Axios: interceptors, tipado, manejo errores      |
| `frontend/types/guia_tipos.md`                      | TypeScript: interfaces, types, genericos         |

---

## 11. Roadmap de aprendizaje

Si vienes de JavaScript/Express/Handlebars y quieres aprender este stack, este es el orden recomendado:

### Fase 1: Fundamentos (sin tocar el codigo)

1. **`Util_Docs/guia_java_para_js.md`** — Lee esto PRIMERO. Necesitas entender que es una clase, un objeto, tipos estaticos, y por que Java tiene `public`, `private`, `void`.
2. **`Util_Docs/guia_typescript_para_js.md`** — TypeScript es "JavaScript con tipos". Si entiendes JSDoc, TypeScript te va a resultar familiar.
3. **`Util_Docs/guia_comandos.md`** — Los comandos Maven equivalen a los de npm. Memoria muscular.

### Fase 2: Backend

4. **`backend/guia_spring_boot.md`** + **`Util_Docs/guia_spring_boot_estructura.md`** — Entiende que es Spring Boot, IoC, DI, anotaciones.
5. **`backend/config/guia_seguridad.md`** — El sistema de autenticacion es la parte mas compleja. Lee SecurityConfig, JwtAuthFilter, UserDetailsServiceImpl.
6. **`backend/service/`**, **`backend/repository/`**, **`backend/model/`** — Revisa las guias de cada capa en orden: Modelo → Repositorio → Servicio → Controlador.
7. **Revisa los archivos `.java` en orden:** `Course.java` → `CourseRepository.java` → `CourseService.java` → `CourseController.java`. Lee los comentarios super detallados al inicio de cada archivo.

### Fase 3: Frontend

8. **`frontend/guia_react_typescript.md`** + **`Util_Docs/guia_react_estructura.md`** — Conceptos de React: componentes, props, estado, ciclo de vida.
9. **`frontend/types/guia_tipos.md`** — Interfaces de TypeScript.
10. **`frontend/services/`** — Como se comunica React con el backend.
11. **`frontend/context/guia_contexto.md`** — AuthContext y el patron Provider.
12. **`frontend/hooks/guia_hooks.md`** — useSocket y otros custom hooks.
13. **Revisa los archivos `.tsx` en orden:** `types/index.ts` → `services/api.ts` → `context/AuthContext.tsx` → `App.tsx` → paginas individuales.

### Fase 4: Integracion

14. **`Util_Docs/guia_arquitectura_comparada.md`** — Ya con las piezas, entiende como encajan.
15. **`Util_Docs/guia_jpa_vs_mongodb.md`** — Entiende las diferencias entre MongoDB y Oracle/JPA.
16. **WebSocket:** `WebSocketConfig.java` → `CourseWebSocketHandler.java` → `hooks/useSocket.ts` → `pages/RealTimeCoursesPage.tsx`.
17. **Flujo de auth completo:** `AuthContext.tsx` → `authService.ts` → `AuthController.java` → `JwtService.java` → `JwtAuthFilter.java`.

---

## 12. Oracle vs MongoDB — Mapa de traduccion

Si vienes de un proyecto con MongoDB y necesitas migrar a Oracle con JPA, esta tabla te muestra el equivalente exacto de cada concepto:

| Concepto               | MongoDB                          | Oracle (JPA)                      |
|------------------------|----------------------------------|-----------------------------------|
| Esquema                | `@Document(collection = "x")`    | `@Entity` + `@Table(name = "X")`  |
| ID                     | `String id` (autogenerado)      | `Long id` con `@SequenceGenerator` |
| Indices                | `@Indexed`                       | `@Column(unique = true)` + `@Index` |
| Relaciones             | `@DBRef` o embedidos            | `@ManyToOne`, `@OneToMany`, `@JoinColumn` |
| Repository             | `MongoRepository<T, String>`     | `JpaRepository<T, Long>`          |
| Queries                | Metodos derivados + `@Query`     | Metodos derivados + `@Query` (JPQL) |
| Paginacion             | `Page` con `totalDocs`, `page`   | `Page` con `totalElements`, `number` |
| Timestamps             | `@CreatedDate`, `@LastModifiedDate` | `LocalDateTime` manual           |

**Ejemplos concretos de las diferencias:**

```java
// MongoDB — ID String, sin esquema rigido
@Document(collection = "courses")
public class Course {
    @Id
    private String id;
    private String title;
}

// Oracle/JPA — ID Long con secuencia, esquema fijo
@Entity
@Table(name = "COURSES")
public class Course {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "course_seq")
    @SequenceGenerator(name = "course_seq", sequenceName = "COURSE_SEQ", allocationSize = 1)
    private Long id;

    @Column(nullable = false, length = 200)
    private String title;
}
```

```java
// MongoDB Repository
public interface CourseRepository extends MongoRepository<Course, String> {
    List<Course> findByTitleContaining(String title);
}

// Oracle JPA Repository
public interface CourseRepository extends JpaRepository<Course, Long> {
    List<Course> findByTitleContainingIgnoreCase(String title);
}
```

```java
// MongoDB — relaciones con @DBRef
@DBRef
private List<Enrollment> enrollments;

// Oracle/JPA — relaciones con @OneToMany y @JoinColumn
@OneToMany(mappedBy = "course", cascade = CascadeType.ALL)
private List<Enrollment> enrollments;
```

> **Consejo:** La guia `Util_Docs/guia_jpa_vs_mongodb.md` profundiza en cada uno de estos puntos con ejemplos comparativos lado a lado.

---

> **template_spring-react-oracle** — Plantilla fullstack Spring Boot + React + TypeScript con Oracle/JPA y dominio escolar (Cursos e Inscripciones).
> Traduccion fiel de `template_express-layered` a un stack enterprise con base de datos relacional.
> Cada archivo Java y TypeScript tiene comentarios iniciales que explican su equivalente en Express.
> Usa las guias de `Util_Docs/` como tu manual de referencia y los comentarios como tu guia paso a paso.
