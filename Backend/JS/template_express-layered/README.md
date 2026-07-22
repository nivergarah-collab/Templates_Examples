# template_express-layered

**Plantilla de Express con arquitectura por capas, lista para escalar.**

Incluye autenticacion JWT con Passport, WebSocket, MongoDB (Mongoose), vistas SSR con Handlebars y un patron de diseno desacoplado que separa responsabilidades en DAO, Repositorio, Servicio, Controlador y Ruta.

---

## Indice

1. [Estructura del proyecto](#1-estructura-del-proyecto)
2. [Arquitectura por capas](#2-arquitectura-por-capas)
3. [Requisitos previos](#3-requisitos-previos)
4. [Instalacion y ejecucion](#4-instalacion-y-ejecucion)
5. [Variables de entorno](#5-variables-de-entorno)
6. [Rutas de la API](#6-rutas-de-la-api)
7. [Rutas de vistas](#7-rutas-de-vistas)
8. [WebSocket](#8-websocket)
9. [Como agregar una nueva entidad](#9-como-agregar-una-nueva-entidad)
10. [Como limpiar la plantilla](#10-como-limpiar-la-plantilla)
11. [Documentacion interna](#11-documentacion-interna)

---

## 1. Estructura del proyecto

```
template_express-layered/
├── .env                          # Variables de entorno (valores falsos de ejemplo)
├── .env.example                  # Plantilla con placeholders
├── .gitignore
├── package.json
├── README.md                     # Este archivo
├── public/
│   ├── css/style.css
│   ├── img/.gitkeep
│   └── js/
│       ├── auth.js               # Login, registro, forgot/reset password
│       ├── ecommerce.js          # Carrito, sesion, checkout
│       └── index.js              # WebSocket admin (crear/eliminar productos)
└── src/
    ├── app.js                    # Entry point — configuracion Express
    ├── websocket.js              # Socket.IO — eventos en tiempo real
    ├── config/
    │   ├── env.config.js         # Carga y validacion de .env
    │   ├── passport.config.js    # Estrategias Passport + JWT
    │   └── DOCUMENTATION.md      # Manual: passport, tokens, cookies
    ├── controllers/
    │   ├── productController.js  # CRUD de productos con multer
    │   ├── sessionController.js  # Auth: register, login, logout, reset-password
    │   └── viewController.js     # Vistas SSR: home, profile, products, cart
    ├── dao/
    │   ├── mongoDAO.js           # Clase base CRUD generica
    │   ├── productManager.js     # DAO de productos
    │   ├── userManager.js        # DAO de usuarios
    │   ├── DOCUMENTATION.md      # Manual: patron DAO
    │   └── models/
    │       ├── productModel.js   # Esquema Mongoose de productos (con paginate)
    │       └── userModel.js      # Esquema Mongoose de usuarios
    ├── dto/
    │   ├── productDTO.js         # Transforma producto para respuesta
    │   └── userDTO.js            # Transforma usuario para respuesta segura
    ├── middlewares/
    │   ├── auth.middleware.js     # authenticateJWT, authorize, authenticateView
    │   ├── error.middleware.js    # notFound + errorHandler centralizado
    │   └── DOCUMENTATION.md      # Manual: middlewares en detalle
    ├── repositories/
    │   ├── productRepository.js  # Logica de negocio de productos (CRUD + stock)
    │   ├── userRepository.js     # Logica de negocio de usuarios
    │   └── DOCUMENTATION.md      # Manual: patron repositorio
    ├── routes/
    │   ├── productRouter.js      # CRUD de productos (GET publico, POST/PUT/DELETE admin)
    │   ├── sessionsRouter.js     # Endpoints de autenticacion
    │   └── viewsRouter.js        # Rutas de vistas HTML
    ├── services/
    │   └── emailService.js       # Nodemailer para reset de password
    ├── utils/
    │   ├── asyncHandler.js       # Wrapper try-catch para async
    │   ├── constantsUtil.js      # __dirname para ES modules
    │   ├── multerUtil.js         # Configuracion de subida de archivos
    │   └── DOCUMENTATION.md      # Manual: utilitarios
    └── views/
        ├── layouts/main.handlebars
        ├── index.handlebars
        ├── login.handlebars
        ├── register.handlebars
        ├── profile.handlebars
        ├── forgotPassword.handlebars
        ├── resetPassword.handlebars
        ├── realTimeProducts.handlebars
        ├── cart.handlebars
        └── notFound.handlebars
```

---

## 2. Arquitectura por capas

La plantilla sigue una arquitectura estrictamente separada en capas. Cada capa tiene una responsabilidad unica y solo se comunica con la capa inmediatamente inferior.

```
Cliente (Browser / Postman)
    │
    ▼
┌─────────────────────────────────────────────────────┐
│                     RUTAS                            │
│  Definen URL + metodo + middlewares + controlador    │
│  Ej: router.get("/", auth, controller.method)       │
└───────────────────────┬─────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────┐
│                  MIDDLEWARES                         │
│  Autenticacion (JWT) + Autorizacion (roles)         │
│  Manejo de errores (404, 500)                       │
└───────────────────────┬─────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────┐
│                  CONTROLADORES                       │
│  Reciben req/res, validan input, llaman servicios,   │
│  arman respuesta (JSON o render)                    │
└───────────────────────┬─────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────┐
│              SERVICIOS / REPOSITORIOS                │
│  Logica de negocio, validaciones, orquestacion       │
│  Ej: purchaseService.orchestrate()                  │
└───────────────────────┬─────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────┐
│                  DAO (Data Access Object)             │
│  CRUD generico contra MongoDB (Mongoose)             │
│  Ej: userManager.getOne({ email })                  │
└───────────────────────┬─────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────┐
│               MODELOS (Mongoose)                     │
│  Schemas con validacion, tipos e indices             │
└─────────────────────────────────────────────────────┘
```

### Reglas de la arquitectura


| Capa         | Importa desde                       | Nunca importa             |
| ------------ | ----------------------------------- | ------------------------- |
| Routes       | middlewares, controllers            | DAO, modelos, servicios   |
| Middlewares  | servicios de auth                   | DAO, modelos              |
| Controllers  | repositorios, servicios, DTOs       | DAO, modelos directamente |
| Repositories | DAOs                                | req, res, next, modelos   |
| DAOs         | modelos                             | req, res, cualquier capa  |
| Servicios    | repositorios, DAOs, otros servicios | req, res                  |

---

## 3. Requisitos previos

- **Node.js** >= 18 (por ES modules nativos)
- **MongoDB** corriendo en `localhost:27017` (o remoto via `MONGODB_URI`)
- **npm** (viene con Node.js)

---

## 4. Instalacion y ejecucion

```bash
# 1. Clonar o copiar la plantilla
cp -r template_express-layered mi-proyecto
cd mi-proyecto

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
# Edita .env con tus valores reales (o copia .env.example a .env)

# 4. Iniciar en modo desarrollo
npm run dev

# 5. Iniciar en produccion
npm start
```

El servidor arranca en `http://localhost:8080` (o el puerto configurado en `.env`).

---

## 5. Variables de entorno


| Variable        | Obligatoria | Descripcion                           |
| --------------- | ----------- | ------------------------------------- |
| `PORT`          | No          | Puerto del servidor (default: 3000)   |
| `APP_URL`       | No          | URL base (para enlaces en correos)    |
| `MONGODB_URI`   | **Si**      | Cadena de conexion a MongoDB          |
| `JWT_SECRET`    | **Si**      | Secreto para firmar tokens JWT        |
| `NODE_ENV`      | No          | `development` o `production`          |
| `EMAIL_SERVICE` | No          | Servicio SMTP (default: gmail)        |
| `EMAIL_USER`    | No          | Usuario SMTP                          |
| `EMAIL_PASS`    | No          | Password SMTP (o token de aplicacion) |

### Archivos de entorno

- **`.env`** — se usa en desarrollo local, contiene valores falsos de ejemplo, se commitea.
- **`.env.example`** — plantilla con placeholders para que otros desarrolladores creen su `.env`.
- **`.env.local`** — NO se commitea (en `.gitignore`), para valores sensible reales locales.

> **Regla:** El codigo siempre lee de `.env` (no de `.env.example` ni `.env.local`).

---

## 6. Rutas de la API

Todas las rutas API devuelven JSON con formato `{ status, payload }` o `{ status, message }` en caso de error.

### Productos (`/api/products`)


| Metodo | Ruta                 | Autenticacion | Descripcion                          |
| ------ | -------------------- | ------------- | ------------------------------------ |
| GET    | `/api/products`      | No            | Listar productos (paginado, filtros) |
| GET    | `/api/products/:pid` | No            | Obtener producto por ID              |
| POST   | `/api/products`      | JWT + admin   | Crear producto (soporta thumbnails)  |
| PUT    | `/api/products/:pid` | JWT + admin   | Actualizar producto                  |
| DELETE | `/api/products/:pid` | JWT + admin   | Eliminar producto                    |

**Parametros de consulta (GET /api/products):**


| Parametro  | Tipo   | Descripcion                                 |
| ---------- | ------ | ------------------------------------------- |
| `limit`    | Number | Cantidad por pagina (default: 10, max: 100) |
| `page`     | Number | Numero de pagina (default: 1)               |
| `sort`     | String | `asc` o `desc` para ordenar por precio      |
| `category` | String | Filtrar por categoria                       |
| `status`   | Bool   | Filtrar por estado (true/false)             |

### Autenticacion (`/api/sessions`)


| Metodo | Ruta                            | Autenticacion | Descripcion                   |
| ------ | ------------------------------- | ------------- | ----------------------------- |
| POST   | `/api/sessions/register`        | No            | Registrar nuevo usuario       |
| POST   | `/api/sessions/login`           | No            | Iniciar sesion                |
| GET    | `/api/sessions/current`         | JWT           | Obtener usuario actual        |
| POST   | `/api/sessions/logout`          | No            | Cerrar sesion (limpia cookie) |
| POST   | `/api/sessions/forgot-password` | No            | Solicitar reset de contrasena |
| POST   | `/api/sessions/reset-password`  | No            | Ejecutar reset de contrasena  |
| GET    | `/api/sessions/users`           | JWT + admin   | Listar todos los usuarios     |
| DELETE | `/api/sessions/users/:uid`      | JWT + admin   | Eliminar usuario              |

### Codigos de error HTTP


| Codigo | Significado                                |
| ------ | ------------------------------------------ |
| 200    | Exito                                      |
| 201    | Creado exitosamente                        |
| 400    | Datos invalidos o incompletos              |
| 401    | No autenticado (token faltante o invalido) |
| 403    | No autorizado (rol incorrecto)             |
| 404    | Recurso o ruta no encontrada               |
| 409    | Conflicto (duplicado)                      |
| 500    | Error interno del servidor                 |

---

## 7. Rutas de vistas


| Metodo | Ruta                     | Autenticacion | Descripcion                        |
| ------ | ------------------------ | ------------- | ---------------------------------- |
| GET    | `/`                      | JWT           | Redirige segun rol                 |
| GET    | `/login`                 | Solo no auth  | Formulario de login                |
| GET    | `/register`              | Solo no auth  | Formulario de registro             |
| GET    | `/forgot-password`       | No            | Formulario de recuperacion         |
| GET    | `/reset-password/:token` | No            | Formulario de nueva contrasena     |
| GET    | `/profile`               | JWT           | Perfil del usuario                 |
| GET    | `/products`              | JWT + user    | Listado de productos               |
| GET    | `/realtimeproducts`      | JWT + admin   | Gestion de productos via WebSocket |
| GET    | `/cart/:cid`             | JWT           | Vista del carrito                  |

---

## 8. WebSocket

**Archivo:** `src/websocket.js`

Socket.IO se conecta sobre el mismo servidor HTTP. La conexion requiere autenticacion JWT via cookie.

### Eventos incluidos


| Evento (cliente → servidor) | Descripcion                   |
| ---------------------------- | ----------------------------- |
| `createProduct`              | Crea un producto (solo admin) |
| `deleteProduct`              | Elimina un producto (admin)   |


| Evento (servidor → cliente) | Descripcion                    |
| ---------------------------- | ------------------------------ |
| `publishProducts`            | Lista actualizada de productos |
| `statusError`                | Error (solo al emisor)         |

### Como agregar un nuevo evento

En `src/websocket.js`, dentro del callback de `connection`, agrega el evento al objeto `eventsMap`:

```js
const eventsMap = {
  // ... eventos existentes ...
  miNuevoEvento: async (data) => {
    // validar permisos si es necesario
    // ejecutar logica
    io.emit("respuesta", resultado);
  },
};
```

Luego, `Object.entries(eventsMap).forEach(...)` lo registra automaticamente.

---

## 9. Como agregar una nueva entidad

La plantilla ya incluye dos entidades funcionales: **User** (autenticacion) y **Product** (CRUD completo). Si necesitas una entidad nueva (ej. `Posts`), el proceso es identico al que siguen User y Product:

> **Tip:** Revisa los archivos de `Product` como referencia viva — `productModel.js`, `productManager.js`, `productRepository.js`, `productController.js`, `productRouter.js`, `productDTO.js`.

Supongamos que quieres agregar una entidad `Posts`:

### Paso 1: Modelo

`src/dao/models/postModel.js`

```js
import mongoose from "mongoose";
const postSchema = new mongoose.Schema(
  { title: String, body: String, author: { type: mongoose.Types.ObjectId, ref: "users" } },
  { timestamps: true }
);
export default mongoose.model("posts", postSchema);
```

### Paso 2: DAO

`src/dao/postManager.js`

```js
import { MongoDAO } from "src/dao/mongoDAO.js";
import postModel from "src/dao/models/postModel.js";
class PostManager extends MongoDAO {
  constructor() { super(postModel); }
}
export const postManager = new PostManager();
```

### Paso 3: Repositorio

`src/repositories/postRepository.js`

```js
import { postManager } from "src/dao/postManager.js";
class PostRepository {
  async getAll() { return postManager.getAll({}); }
  async getByID(id) { return postManager.getOne({ _id: id }); }
  async create(data) { return postManager.create(data); }
}
export const postRepository = new PostRepository();
```

### Paso 4: Controlador

`src/controllers/postController.js`

```js
import { postRepository } from "src/repositories/postRepository.js";
export const getPosts = async (req, res, next) => {
  try {
    const posts = await postRepository.getAll();
    res.json({ status: "success", payload: posts });
  } catch (err) { next(err); }
};
```

### Paso 5: Rutas

`src/routes/postRouter.js`

```js
import { Router } from "express";
import { getPosts } from "src/controllers/postController.js";
import { authenticateCurrent } from "src/middlewares/auth.middleware.js";
const router = Router();
router.get("/", authenticateCurrent, getPosts);
export default router;
```

### Paso 6: Registrar en app.js

```js
import postRouter from "src/routes/postRouter.js";
app.use("/api/posts", postRouter);
```

---

## 10. Como limpiar la plantilla

Cuando uses esta plantilla para un proyecto real, deberas eliminar el codigo de ejemplo que no necesites.

### Lo que puedes eliminar

**Seguro (no afecta la estructura):**

- Las vistas de ejemplo (`cart.handlebars`, `realTimeProducts.handlebars`) si no usas carrito o WebSocket.
- Los controladores viewController si solo usas API (sin SSR).
- Los archivos de `public/js/` que no uses.
- Los estilos de `public/css/` (cambiarlos por los tuyos).

**Con cuidado (afecta funcionalidad):**

- Las funciones de `emailService.js` si no envias correos (pero manten el archivo como placeholder).
- Los metodos de `sessionController.js` que no uses (forgot-password, reset-password, etc).
- Si no necesitas productos, elimina `productRouter.js`, `productController.js`, `productRepository.js`, `productManager.js`, `productModel.js`, `productDTO.js` y remueve las referencias en `app.js`, `websocket.js` y `viewController.js`.

**No eliminar (estructura base):**

- `mongoDAO.js`, los managers DAO, `MongoDAO` — sin esto no hay persistencia.
- `env.config.js`, `passport.config.js` — configuracion esencial.
- `auth.middleware.js`, `error.middleware.js` — seguridad y manejo de errores.
- `asyncHandler.js`, `constantsUtil.js` — utilidades transversales.

### Limpieza de comentarios

Cada archivo tiene un bloque de comentario inicial que explica su proposito. Si el archivo ya cumple su funcion en tu proyecto, puedes eliminar esos comentarios. El unico archivo que no tiene bloque inicial es `app.js`, que usa comentarios breves de seccion (tambien limpiables).

---

## 11. Documentacion interna

Ademas de este README, cada capa tiene su propio archivo `DOCUMENTATION.md` con informacion detallada:


| Archivo                             | Contenido                                           |
| ----------------------------------- | --------------------------------------------------- |
| `src/config/DOCUMENTATION.md`       | Pasaporte, estrategias JWT, cookies, env            |
| `src/dao/DOCUMENTATION.md`          | Patron DAO, MongoDAO base, modelos                  |
| `src/repositories/DOCUMENTATION.md` | Patron repositorio, diferencia con DAO              |
| `src/middlewares/DOCUMENTATION.md`  | Autenticacion vs autorizacion, orden de middlewares |
| `src/utils/DOCUMENTATION.md`        | asyncHandler, constantsUtil, multer                 |

Estos archivos funcionan como manual de referencia: explican _por que_ cada capa existe y _como_ modificarla, sin ser tutoriales paso a paso.

---

> **template_express-layered** — Creado a partir de una arquitectura real probada en produccion.
> Usalo como punto de partida, no como jaula. Adaptalo, rompelo, mejoralo.
