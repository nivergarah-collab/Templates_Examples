# Arquitectura comparada: Express-Layered vs Spring-React (Oracle/JPA)

## Indice
1. [Vision general](#1-vision-general)
2. [Backend: Express vs Spring Boot](#2-backend)
3. [Frontend: Handlebars vs React](#3-frontend)
4. [Flujo de autenticacion comparado](#4-flujo-de-autenticacion)
5. [WebSocket: Socket.IO vs STOMP](#5-websocket)
6. [Mapeo de archivos](#6-mapeo-de-archivos)

---

## 1. Vision general

| Aspecto              | template_express-layered                | template_spring-react-oracle                |
|----------------------|-----------------------------------------|---------------------------------------------|
| Lenguaje backend     | JavaScript (Node.js)                    | Java 17+                                    |
| Framework backend    | Express + Mongoose + Passport            | Spring Boot + Spring Data JPA + Spring Security |
| Frontend             | Handlebars (SSR del lado servidor)      | React + TypeScript (SPA del lado cliente)   |
| Comunicacion         | Server-Side Rendering (HTML directo)     | REST API (JSON) + WebSocket                 |
| Tiempo real          | Socket.IO                               | STOMP + SockJS                              |
| Tipos                | JavaScript (sin tipos)                  | TypeScript (tipado estatico en frontend)    |
| Base de datos        | MongoDB via Mongoose                    | **Oracle via Spring Data JPA**              |
| IDs                  | String (ObjectId autogenerado)          | **Long (autoincremental via secuencia Oracle)** |
| Paginacion           | `mongoose-paginate` (docs, totalDocs)   | **Spring Data Page (content, totalElements)** |

---

## 2. Backend

### Arquitectura de capas

```
EXPRESS                           SPRING BOOT (JPA)
══════════                        ═════════════════

Routes                            Controller (@RestController)
  │ router.get("/", handler)        │ @GetMapping("/")
  ▼                                 ▼
Middleware                         Security Filter (JwtAuthFilter)
  │ passport.authenticate()         │ Filtro global + @PreAuthorize
  ▼                                 ▼
Controller                         Service (@Service)
  │ valida req, llama service       │ logica de negocio
  ▼                                 ▼
Service / Repository               Repository (@Repository)
  │ logica de negocio + DAO         │ JpaRepository (metodos derivados)
  ▼                                 ▼
DAO (MongoDAO)                     Spring Data JPA + JPQL
  │ CRUD generico                   │ Implementacion automatica
  ▼                                 ▼
Model (Mongoose Schema)            Model (@Entity)
  │ define esquema + validacion     │ mapeo a tabla Oracle con anotaciones
  ▼                                 ▼
MongoDB                            Oracle (via JDBC + Hibernate)
```

### Diferencias clave

| Concepto Express          | Como se hace en Express                   | Como se hace en Spring Boot              |
|---------------------------|-------------------------------------------|------------------------------------------|
| Definir ruta              | `router.get("/api/courses", handler)`     | `@GetMapping("/api/courses")`            |
| Middleware de auth        | `router.use(passport.authenticate("jwt"))`| `JwtAuthFilter` global + `@PreAuthorize` |
| Obtener body              | `req.body`                                | `@RequestBody DTO dto`                   |
| Obtener params URL        | `req.params.id`                           | `@PathVariable Long id`                  |
| Obtener query string      | `req.query.page`                          | `@RequestParam int page`                 |
| Responder JSON            | `res.json(data)`                          | `return ResponseEntity.ok(data)`         |
| Error handler             | `next(err)` + middleware                  | `@ExceptionHandler` + `@ControllerAdvice`|
| Inyeccion de dependencias | `import` manual                           | `@Autowired` o constructor               |
| Validar datos             | `if (!body.name) throw...`                | `@Valid` + `jakarta.validation`          |
| ID de entidad             | `_id: ObjectId` (String)                  | `Long` + secuencia Oracle                |
| Paginacion                | `paginate()` → `{ docs, totalDocs }`      | `findAll(Pageable)` → `{ content, totalElements }` |

### Paginacion: MongoDB vs JPA

| Aspecto               | MongoDB (mongoose-paginate)    | JPA (Spring Data Page)       |
|------------------------|--------------------------------|------------------------------|
| Lista de items         | `result.docs`                  | `result.content`             |
| Total de elementos     | `result.totalDocs`             | `result.totalElements`       |
| Total de paginas       | `result.totalPages`            | `result.totalPages`          |
| Pagina actual          | `result.page` (base 1)         | `result.number` (base 0)     |
| Limite por pagina      | `result.limit`                 | `result.size`                |
| Query paginado         | `Model.paginate(filter, opts)` | `repository.findAll(Pageable)` |

**¡Cuidado!** En JPA las paginas empiezan en **0** (no en 1 como en MongoDB). En Express usas `page - 1` al calcular skip; en Spring Boot `PageRequest.of(0, 10)` es la pagina 1.

### IDs: String vs Long

```javascript
// Express/MongoDB — ID es String (ObjectId)
@Id
private String id;  // "6628f1a2b3c4d5e6f7a8b9c0"
```

```java
// Spring Boot/JPA — ID es Long con secuencia Oracle
@Id
@GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "course_seq")
@SequenceGenerator(name = "course_seq", sequenceName = "COURSE_SEQ", allocationSize = 1)
private Long id;  // 1, 2, 3, ...
```

### Ejemplo lado a lado

```javascript
// EXPRESS — src/routes/courseRouter.js
router.get("/", async (req, res, next) => {
  try {
    const courses = await courseRepository.getAllCourses(req.query);
    res.json({ status: "success", payload: courses });
  } catch (err) { next(err); }
});
```

```java
// SPRING BOOT — CourseController.java
@GetMapping
public ResponseEntity<Page<CourseDTO>> getAll(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size,
        @RequestParam(required = false) String search) {
    var result = courseService.getAllCourses(page, size, search);
    return ResponseEntity.ok(result);
}
```

---

## 3. Frontend

### SSR (Handlebars) vs SPA (React)

```
HANDLEBARS (SSR)                      REACT (SPA)
══════════════                        ════════════

Cliente solicita /courses             Cliente solicita /
    │                                      │
    ▼                                      ▼
Express recibe request                 Servidor Spring Boot
    │                                      │
    ▼                                      ▼
Express consulta BD                    Spring Boot: sirve archivos
    │                                   estaticos (index.html)
    ▼                                      │
Express renderiza                       React Router toma control
  index.handlebars                          │
  con {{#each courses}}                     ▼
    │                                   React: useEffect → API call
    ▼                                       │
Cliente recibe HTML                      Spring Boot responde JSON
  ya renderizado                              │
    │                                       ▼
    ▼                                   React renderiza componentes
  (para cambiar algo,                    con los datos recibidos
   recarga la pagina)                        │
                                             ▼
                                         (solo se actualiza el
                                          componente, no la pagina)
```

### Como se ve en codigo

```javascript
// EXPRESS + HANDLEBARS — el backend renderiza
// viewController.js
export const courseList = async (req, res) => {
  const courses = await courseRepository.getAllCourses(req.query);
  res.render("index", { title: "Cursos", courses });
};

// index.handlebars
{{#each courses}}
  <div class="card">{{this.name}} - {{this.code}}</div>
{{/each}}
```

```tsx
// REACT — el frontend renderiza (API call)
// CoursesPage.tsx
function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);

  useEffect(() => {
    api.get("/courses").then(res => setCourses(res.data.content));
  }, []);

  return (
    <div>
      {courses.map(c => (
        <div className="card" key={c.id}>{c.name} - {c.code}</div>
      ))}
    </div>
  );
}
```

---

## 4. Flujo de autenticacion

### Express (template_express-layered)

```
1. Cliente → POST /api/sessions/login { email, password }
2. Passport "login" strategy busca user por email, compara bcrypt
3. Si ok: generateToken(user) → JWT
4. Setea cookie httpOnly "tokens" con el JWT
5. Cliente responde con UserDTO + redirect segun rol

Requests siguientes:
6. Cookie se envia automaticamente en cada request
7. Passport "jwt" strategy verifica token, busca user, adjunta a req.user
8. authorize("admin") chequea req.user.role
```

### Spring Boot (template_spring-react-oracle)

```
1. Cliente → POST /api/auth/login { email, password }
2. AuthenticationManager.authenticate() → UserDetailsService.loadUserByUsername()
3. Compara password con BCryptPasswordEncoder
4. Si ok: JwtService.generateToken(user) → JWT
5. Devuelve JSON { token, user }
6. Cliente guarda token en localStorage

Requests siguientes:
7. Cliente envia header: Authorization: Bearer <token>
8. JwtAuthFilter extrae token, valida firma, setea SecurityContext
9. @PreAuthorize("hasRole('ADMIN')") evalua el rol del usuario autenticado
```

### Diferencia fundamental

| Express                          | Spring Boot                          |
|----------------------------------|--------------------------------------|
| Token en cookie httpOnly         | Token en localStorage (header)       |
| cookie-parser + passport-jwt     | jwt.io (jjwt) + SecurityContext      |
| Middleware por ruta              | Filtro global + anotaciones          |
| authorize("admin")               | @PreAuthorize("hasRole('ADMIN')")    |

---

## 5. WebSocket

### Socket.IO (Express)

```javascript
// servidor
io.on("connection", (socket) => {
  socket.on("createCourse", async (data) => {
    const course = await courseService.create(data);
    io.emit("publishCourses", allCourses);
  });
});

// cliente
const socket = io();
socket.emit("createCourse", { name: "Nuevo", code: "CS101" });
socket.on("publishCourses", (courses) => renderCourses(courses));
```

### STOMP + SockJS (Spring Boot)

```java
// servidor
@MessageMapping("/courses/create")
@SendTo("/topic/courses")
public CourseDTO createCourse(CourseDTO dto) {
    return courseService.create(dto);
}

// cliente (React con @stomp/stompjs)
import { Client } from "@stomp/stompjs";
const client = new Client({ brokerURL: "ws://localhost:8080/ws" });
client.publish({ destination: "/app/courses/create", body: JSON.stringify(data) });
client.subscribe("/topic/courses", (message) => {
  const courses = JSON.parse(message.body);
  renderCourses(courses);
});
```

**Nota:** En este template, por simplicidad, el frontend usa `socket.io-client` que se conecta via SockJS al backend STOMP. El hook `useSocket` abstrae esta complejidad.

---

## 6. Mapeo de archivos

Cada archivo del template Express tiene su equivalente en el template Spring-React (Oracle/JPA):

| Express                              | Spring Boot Backend                    | React Frontend                     |
|--------------------------------------|----------------------------------------|------------------------------------|
| `src/app.js`                         | `TemplateApplication.java`             | `src/main.tsx` + `src/App.tsx`     |
| `src/config/env.config.js`           | `application.properties`               | `.env` + `vite.config.ts`          |
| `src/config/passport.config.js`      | `config/SecurityConfig.java`           | `context/AuthContext.tsx`          |
| `src/middlewares/auth.middleware.js`  | `security/JwtAuthFilter.java`          | — (lo maneja el interceptor)       |
| `src/middlewares/error.middleware.js` | `config/GlobalExceptionHandler.java`   | interceptor de axios               |
| `src/routes/sessionsRouter.js`       | `controller/AuthController.java`       | `services/authService.ts`          |
| `src/routes/courseRouter.js`         | `controller/CourseController.java`     | `services/courseService.ts`        |
| `src/controllers/sessionController.js` | — (fusionado en AuthController)      | `context/AuthContext.tsx`          |
| `src/controllers/viewController.js`  | — (no existe, React maneja las vistas) | paginas/ componentes              |
| `src/controllers/courseController.js` | — (fusionado en CourseController)    | `services/courseService.ts`        |
| `src/services/emailService.js`       | `service/EmailService.java`            | — (backend only)                   |
| `src/repositories/userRepository.js` | `service/UserService.java`             | — (backend only)                   |
| `src/repositories/courseRepository.js` | `service/CourseService.java`        | — (backend only)                   |
| `src/dao/userManager.js`             | `repository/UserRepository.java`       | — (backend only)                   |
| `src/dao/courseManager.js`           | `repository/CourseRepository.java`     | — (backend only)                   |
| `src/dao/mongoDAO.js`                | — (lo reemplaza Spring Data JPA)      | —                                  |
| `src/dao/models/userModel.js`        | `model/User.java` (con @Entity)        | `types/index.ts` (User)            |
| `src/dao/models/courseModel.js`      | `model/Course.java` (con @Entity)      | `types/index.ts` (Course)          |
| `src/dto/userDTO.js`                | `dto/UserDTO.java`                     | — (no necesario en frontend)      |
| `src/dto/courseDTO.js`              | `dto/CourseDTO.java`                   | — (no necesario en frontend)      |
| `src/websocket.js`                   | `websocket/CourseWebSocketHandler.java`| `hooks/useSocket.ts`              |
| `src/views/*.handlebars`             | — (no existen)                         | `pages/*.tsx`                      |
| `public/js/*.js`                     | — (no existen)                         | `components/*.tsx` + `services/*` |
| `public/css/style.css`               | — (no existe)                          | `styles/index.css`                 |

---

## Resumen

Si entiendes el template `template_express-layered`, ya entiendes el 80% de `template_spring-react-oracle`. Los conceptos son los mismos:

| Concepto           | Express-Layered                         | Spring-React (Oracle/JPA)                     |
|--------------------|-----------------------------------------|-----------------------------------------------|
| Separacion capas   | Route → Middleware → Controller → Service/Repo → DAO → Model | Controller → Service → Repository → Model |
| Autenticacion      | Passport + JWT + cookie                 | Spring Security + JWT + header (Bearer)       |
| Autorizacion       | `authorize("admin")` middleware         | `@PreAuthorize("hasRole('ADMIN')")`           |
| CRUD cursos        | `courseController.js`                   | `CourseController.java`                       |
| Tiempo real        | Socket.IO events                        | STOMP @MessageMapping + @SendTo               |
| Vistas             | Handlebars templates                    | Componentes React + JSX                       |
| BD                 | Mongoose Schema                         | **@Entity + JpaRepository + Oracle**          |
| IDs                | String (ObjectId)                       | **Long + secuencia Oracle**                   |
| Paginacion         | `docs` / `totalDocs`                    | **`content` / `totalElements`**               |

**La unica diferencia real** es que en Express todo se configura manualmente (importas, creas instancias, las conectas en app.js), mientras que Spring Boot lo hace automaticamente via anotaciones e inversion de control.
