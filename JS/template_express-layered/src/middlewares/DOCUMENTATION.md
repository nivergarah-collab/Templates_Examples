# Middlewares — Autenticacion, Autorizacion y Manejo de Errores

## Indice

1. [Que es un Middleware?](#1-que-es-un-middleware)
2. [Autenticacion vs Autorizacion](#2-autenticacion-vs-autorizacion)
3. [Middleware de Autenticacion](#3-middleware-de-autenticacion)
4. [Middleware de Autorizacion](#4-middleware-de-autorizacion)
5. [Middleware de Errores](#5-middleware-de-errores)
6. [Orden de los Middlewares](#6-orden-de-los-middlewares)

---

## 1. Que es un Middleware?

En Express, un middleware es una funcion que tiene acceso al objeto `req`, `res` y `next`. Puede:

- Ejecutar codigo.
- Modificar `req` y `res`.
- Terminar el ciclo request-response.
- Llamar a `next()` para pasar al siguiente middleware.

### Tipos de middleware en esta plantilla

| Tipo                | Ubicacion                  | Proposito                          |
|---------------------|----------------------------|------------------------------------|
| A nivel de app      | `app.js`                   | cookie-parser, JSON, static, etc.  |
| De autenticacion    | `auth.middleware.js`       | Verificar JWT                      |
| De autorizacion     | `auth.middleware.js`       | Verificar roles                    |
| De error            | `error.middleware.js`      | Capturar y responder errores       |

---

## 2. Autenticacion vs Autorizacion

| Concepto        | Pregunta       | Middleware                  |
|-----------------|----------------|-----------------------------|
| Autenticacion   | Quien eres?    | `authenticateJWT` / `authenticateCurrent` / `authenticateView` |
| Autorizacion    | Que puedes hacer? | `authorize("admin")` / `authorizeView("user")` |

**Regla:** La autenticacion siempre va antes que la autorizacion en la cadena de middlewares.

```js
router.get("/admin", authenticateJWT, authorize("admin"), adminController);
```

---

## 3. Middleware de Autenticacion

### `authenticateJWT`

- Usa la estrategia Passport `"jwt"`.
- Si el token es invalido o falta → responde 401 JSON.
- Ideal para rutas de API.

### `authenticateCurrent`

- Usa la estrategia Passport `"current"`.
- Identico a `authenticateJWT` pero con nombre separado.
- Permite tener distinto manejo de error si es necesario.

### `authenticateView`

- Usa la estrategia Passport `"current"`.
- Si el token es invalido o falta → redirige a `/login`.
- Ideal para rutas de vistas SSR.

### `redirectIfAuthenticated`

- Usa la estrategia Passport `"current"`.
- Si el usuario ya esta autenticado → redirige a `/`.
- Ideal para paginas de login/register.

---

## 4. Middleware de Autorizacion

### `authorize(...roles)`

- Recibe uno o mas roles permitidos.
- Si el usuario no tiene el rol → 403 JSON.
- Uso: `authorize("admin")` o `authorize("user", "admin")`.

### `authorizeView(...roles)`

- Igual que `authorize` pero para vistas.
- Si no tiene permiso → renderiza pagina de error 403.

**Nota:** `authorize` y `authorizeView` requieren que `req.user` exista (debe haberse ejecutado un middleware de autenticacion antes).

---

## 5. Middleware de Errores

### `notFound`

- Se registra **despues** de todas las rutas.
- Si ninguna ruta coincidio, responde 404.

### `errorHandler`

- Se registra **al final**, despues de `notFound`.
- Captura errores lanzados con `next(err)`.
- Clasifica el error por tipo y responde con codigo apropiado.

**Importante:** A diferencia de los otros middlewares, el error handler tiene **4 parametros** `(err, req, res, next)`. Express lo reconoce por la cantidad de parametros.

### Registro en app.js

```js
app.use(notFound);        // 404
app.use(errorHandler);    // errores
```

---

## 6. Orden de los Middlewares

El orden en `app.js` es critico:

```js
// 1. Middlewares globales (afectan todas las rutas)
app.use(cookieParser());
app.use(express.json());

// 2. Inicializacion de Passport
initPassport();
app.use(passport.initialize());

// 3. Rutas (cada ruta usa sus propios middlewares de auth)
app.use("/api/sessions", sessionsRouter);
app.use("/", viewsRouter);

// 4. Manejo de errores (siempre al final)
app.use(notFound);
app.use(errorHandler);
```

**Regla de oro:** Los middlewares de error siempre van al final. Las rutas van en medio. Los middlewares globales van al principio.
