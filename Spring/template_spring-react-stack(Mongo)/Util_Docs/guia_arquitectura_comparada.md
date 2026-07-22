# Arquitectura comparada: Express-Layered vs Spring-React

## Indice
1. [Vision general](#1-vision-general)
2. [Backend: Express vs Spring Boot](#2-backend)
3. [Frontend: Handlebars vs React](#3-frontend)
4. [Flujo de autenticacion comparado](#4-flujo-de-autenticacion)
5. [WebSocket: Socket.IO vs STOMP](#5-websocket)
6. [Mapeo de archivos](#6-mapeo-de-archivos)

---

## 1. Vision general

| Aspecto              | template_express-layered              | template_spring-react-stack                |
|----------------------|---------------------------------------|--------------------------------------------|
| Lenguaje backend     | JavaScript (Node.js)                  | Java 17+                                   |
| Framework backend    | Express + Mongoose + Passport         | Spring Boot + Spring Data + Spring Security|
| Frontend             | Handlebars (SSR del lado servidor)   | React + TypeScript (SPA del lado cliente)  |
| Comunicacion         | Server-Side Rendering (HTML directo)  | REST API (JSON) + WebSocket                |
| Tiempo real          | Socket.IO                             | STOMP + SockJS                             |
| Tipos                | JavaScript (sin tipos)                | TypeScript (tipado estatico en frontend)   |
| Base de datos        | MongoDB via Mongoose                  | MongoDB via Spring Data                    |

---

## 2. Backend

### Arquitectura de capas

```
EXPRESS                           SPRING BOOT
══════════                        ════════════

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
  │ logica de negocio + DAO         │ MongoRepository (metodos derivados)
  ▼                                 ▼
DAO (MongoDAO)                     Spring Data MongoDB
  │ CRUD generico                   │ Implementacion automatica
  ▼                                 ▼
Model (Mongoose Schema)            Model (@Document)
  │ define esquema + validacion     │ define campos + anotaciones
  ▼                                 ▼
MongoDB                            MongoDB
```

### Diferencias clave

| Concepto Express          | Como se hace en Express                   | Como se hace en Spring Boot              |
|---------------------------|-------------------------------------------|------------------------------------------|
| Definir ruta              | `router.get("/api/users", handler)`       | `@GetMapping("/api/users")`              |
| Middleware de auth        | `router.use(passport.authenticate("jwt"))`| `JwtAuthFilter` global + `@PreAuthorize` |
| Obtener body              | `req.body`                                | `@RequestBody DTO dto`                   |
| Obtener params URL        | `req.params.id`                           | `@PathVariable String id`                |
| Obtener query string      | `req.query.page`                          | `@RequestParam int page`                 |
| Responder JSON            | `res.json(data)`                          | `return ResponseEntity.ok(data)`         |
| Error handler             | `next(err)` + middleware                  | `@ExceptionHandler` + `@ControllerAdvice`|
| Inyeccion de dependencias | `import` manual                           | `@Autowired`                              |
| Validar datos             | `if (!body.name) throw...`                | `@Valid` + `jakarta.validation`          |

### Ejemplo lado a lado

```javascript
// EXPRESS — src/routes/productRouter.js
router.get("/", async (req, res, next) => {
  try {
    const products = await productRepository.getAllProducts(req.query);
    res.json({ status: "success", payload: products });
  } catch (err) { next(err); }
});
```

```java
// SPRING BOOT — ProductController.java
@GetMapping
public ResponseEntity<?> getAll(
        @RequestParam(defaultValue = "1") int page,
        @RequestParam(defaultValue = "10") int size) {
    var result = productService.getAllProducts(page, size);
    return ResponseEntity.ok(result);
}
```

---

## 3. Frontend

### SSR (Handlebars) vs SPA (React)

```
HANDLEBARS (SSR)                      REACT (SPA)
══════════════                        ════════════

Cliente solicita /products            Cliente solicita /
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
  con {{#each products}}                    ▼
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
export const productList = async (req, res) => {
  const products = await productRepository.getAllProducts(req.query);
  res.render("index", { title: "Productos", products });
};

// index.handlebars
{{#each products}}
  <div class="card">{{this.title}} - ${{this.price}}</div>
{{/each}}
```

```tsx
// REACT — el frontend renderiza (API call)
// ProductsPage.tsx
function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    api.get("/products").then(res => setProducts(res.data.docs));
  }, []);

  return (
    <div>
      {products.map(p => (
        <div className="card" key={p.id}>{p.title} - ${p.price}</div>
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

### Spring Boot (template_spring-react-stack)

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
  socket.on("createProduct", async (data) => {
    const product = await productService.create(data);
    io.emit("publishProducts", allProducts);
  });
});

// cliente
const socket = io();
socket.emit("createProduct", { title: "Nuevo", price: 100 });
socket.on("publishProducts", (products) => renderProducts(products));
```

### STOMP + SockJS (Spring Boot)

```java
// servidor
@MessageMapping("/products/create")
@SendTo("/topic/products")
public ProductDTO createProduct(ProductDTO dto) {
    return productService.create(dto);
}

// cliente (React con @stomp/stompjs)
import { Client } from "@stomp/stompjs";
const client = new Client({ brokerURL: "ws://localhost:8080/ws" });
client.publish({ destination: "/app/products/create", body: JSON.stringify(data) });
client.subscribe("/topic/products", (message) => {
  const products = JSON.parse(message.body);
  renderProducts(products);
});
```

**Nota:** En este template, por simplicidad, el frontend usa `socket.io-client` que se conecta via SockJS al backend STOMP. El hook `useSocket` abstrae esta complejidad.

---

## 6. Mapeo de archivos

Cada archivo del template Express tiene su equivalente en el template Spring-React:

| Express                              | Spring Boot Backend                    | React Frontend                     |
|--------------------------------------|----------------------------------------|------------------------------------|
| `src/app.js`                         | `TemplateApplication.java`             | `src/main.tsx` + `src/App.tsx`     |
| `src/config/env.config.js`           | `application.properties`               | `.env` + `vite.config.ts`          |
| `src/config/passport.config.js`      | `config/SecurityConfig.java`           | `context/AuthContext.tsx`          |
| `src/middlewares/auth.middleware.js`  | `security/JwtAuthFilter.java`          | — (lo maneja el interceptor)       |
| `src/middlewares/error.middleware.js` | `config/GlobalExceptionHandler.java`   | interceptor de axios               |
| `src/routes/sessionsRouter.js`       | `controller/AuthController.java`       | `services/authService.ts`          |
| `src/routes/productRouter.js`        | `controller/ProductController.java`    | `services/productService.ts`       |
| `src/controllers/sessionController.js` | — (fusionado en AuthController)      | `context/AuthContext.tsx`          |
| `src/controllers/viewController.js`  | — (no existe, React maneja las vistas) | paginas/ componentes              |
| `src/controllers/productController.js` | — (fusionado en ProductController)   | `services/productService.ts`       |
| `src/services/emailService.js`       | `service/EmailService.java`            | — (backend only)                   |
| `src/repositories/userRepository.js` | `service/UserService.java`             | — (backend only)                   |
| `src/repositories/productRepository.js` | `service/ProductService.java`       | — (backend only)                   |
| `src/dao/userManager.js`             | `repository/UserRepository.java`       | — (backend only)                   |
| `src/dao/productManager.js`          | `repository/ProductRepository.java`    | — (backend only)                   |
| `src/dao/mongoDAO.js`                | — (lo reemplaza Spring Data)          | —                                  |
| `src/dao/models/userModel.js`        | `model/User.java`                      | `types/index.ts` (User)            |
| `src/dao/models/productModel.js`     | `model/Product.java`                   | `types/index.ts` (Product)         |
| `src/dto/userDTO.js`                | `dto/UserDTO.java`                     | — (no necesario en frontend)      |
| `src/dto/productDTO.js`             | `dto/ProductDTO.java`                  | — (no necesario en frontend)      |
| `src/websocket.js`                   | `websocket/ProductWebSocketHandler.java` | `hooks/useSocket.ts`             |
| `src/views/*.handlebars`             | — (no existen)                         | `pages/*.tsx`                     |
| `public/js/*.js`                     | — (no existen)                         | `components/*.tsx` + `services/*` |
| `public/css/style.css`               | — (no existe)                          | `styles/index.css`                |

---

## Resumen

Si entiendes el template `template_express-layered`, ya entiendes el 80% de `template_spring-react-stack`. Los conceptos son los mismos:

| Concepto           | Express-Layered                         | Spring-React                                 |
|--------------------|-----------------------------------------|----------------------------------------------|
| Separacion capas   | Route → Middleware → Controller → Service/Repo → DAO → Model | Controller → Service → Repository → Model |
| Autenticacion      | Passport + JWT + cookie                 | Spring Security + JWT + header (Bearer)      |
| Autorizacion       | `authorize("admin")` middleware         | `@PreAuthorize("hasRole('ADMIN')")`          |
| CRUD productos     | `productController.js`                  | `ProductController.java`                     |
| Tiempo real        | Socket.IO events                        | STOMP @MessageMapping + @SendTo              |
| Vistas             | Handlebars templates                    | Componentes React + JSX                      |
| BD                 | Mongoose Schema                         | @Document + MongoRepository                  |

**La unica diferencia real** es que en Express todo se configura manualmente (importas, creas instancias, las conectas en app.js), mientras que Spring Boot lo hace automaticamente via anotaciones e inversion de control.
