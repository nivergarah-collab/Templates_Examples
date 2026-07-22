# Configuracion — passport, JWT, cookies y variables de entorno

## Indice

1. [Variables de entorno (`env.config.js`)](#1-variables-de-entorno)
2. [Estrategias Passport (`passport.config.js`)](#2-estrategias-passport)
3. [Tokens JWT](#3-tokens-jwt)
4. [Cookies vs localStorage](#4-cookies-vs-localstorage)
5. [Flujo de autenticacion completo](#5-flujo-de-autenticacion-completo)
6. [Personalizacion y buenas practicas](#6-personalizacion-y-buenas-practicas)

---

## 1. Variables de entorno

**Archivo:** `src/config/env.config.js`

Este modulo es el primero que se importa en `app.js`. Su unica responsabilidad es cargar `.env` con `dotenv` y exportar un objeto congelado (`Object.freeze`) con todas las variables validadas.

### Reglas de uso

- **Nunca** importes `dotenv` ni accedas a `process.env` directamente en otro archivo.
- Siempre usa `import { env } from "src/config/env.config.js"`.
- Las variables obligatorias se validan al arranque: si faltan, la aplicacion lanza un error y no continua.

### Como agregar una variable nueva

1. Agregala a `.env` y `.env.example`.
2. Agregala al objeto `env` en `env.config.js`.
3. Si es obligatoria, agregala al array `required`.

### .env vs .env.example

| Archivo          | Proposito                                                                 |
|------------------|---------------------------------------------------------------------------|
| `.env`           | Usado en desarrollo local. Contiene valores falsos de ejemplo.            |
| `.env.example`   | Plantilla con placeholders para que otros desarrolladores creen su .env.  |

Ambos se commitean. `.env` se incluye porque es de ejemplo; `.env.local` si esta en `.gitignore`.

---

## 2. Estrategias Passport

**Archivo:** `src/config/passport.config.js`

### `login` (LocalStrategy)

**Capa:** Transporte (HTTP)

Autentica con `email` + `password`. El flujo es:

1. Passport extrae `email` y `password` del body.
2. La estrategia busca al usuario por email via `userRepository.getUserByEmail`.
3. Compara la password con bcrypt.
4. Si coincide, adjunta el usuario a `req.user`. Si no, responde 401.

**Uso en rutas:**
```js
passport.authenticate("login", { session: false })
```

### `jwt` (JWTStrategy)

**Capa:** Transporte (HTTP)

Extrae el token JWT desde:

1. Cookie `tokens` (via `cookieExtractor`).
2. Header `Authorization: Bearer <token>` (fallback).

Luego:
1. Verifica la firma contra `JWT_SECRET`.
2. Busca al usuario por el `id` del payload.
3. Adjunta el usuario completo a `req.user`.

**Uso en rutas:**
```js
passport.authenticate("jwt", { session: false })
```

### `current` (JWTStrategy)

Identica a `jwt`, pero con nombre distinto. Existe para que las rutas de vistas puedan usar una estrategia separada y asi tener distinto manejo de error (redirect en vez de 401 JSON).

### Por que dos estrategias JWT identicas?

En una ruta API quieres que un token invalido devuelva `{ status: "error", message: "No autorizado" }`. En una ruta de vista quieres redirigir al login. Con dos estrategias separadas puedes:
- En `auth.middleware.js`, `authenticateJWT` usa "jwt" y responde 401.
- `authenticateView` usa "current" y redirige a `/login`.

---

## 3. Tokens JWT

### `generateToken(user)`

Crea un token con:
- **Payload:** `{ id, email, role }`
- **Secreto:** `env.jwtSecret`
- **Expira:** 24 horas
- **Uso:** Sesion estandar (login, acceso a rutas protegidas).

### `generateResetToken(user)`

Crea un token con:
- **Payload:** `{ id, purpose: "password-reset" }`
- **Secreto:** `env.jwtSecret + user.password` (concatenado con el hash actual de la password).
- **Expira:** 1 hora
- **Uso:** Reset de contraseña por email.

El secreto incluye el hash de la password actual. Esto significa que si el usuario cambia su password, cualquier token de reset anterior se invalida automaticamente (la firma cambiaria).

### `verifyResetToken(token, user)`

Verifica:
1. Firma valida (con `secret + user.password` actual).
2. `purpose` es `"password-reset"`.
3. `id` coincide con el usuario.

---

## 4. Cookies vs localStorage

Esta plantilla almacena el JWT en una **cookie httpOnly** por razones de seguridad:

| Aspecto               | Cookie httpOnly                          | localStorage                            |
|------------------------|------------------------------------------|-----------------------------------------|
| Acceso desde JS       | No accesible (`httpOnly`)                | Accesible (`document.localStorage`)     |
| Vecto de ataque       | No vulnerable a XSS directo              | Robable via XSS                         |
| CSRF                  | Vulnerable (mitigar con SameSite)        | No vulnerable (no se envia automatico)  |
| Facilidad de uso      | Se envia automaticamente en cada request | Requiere adjuntar manualmente           |

**Recomendacion:** Usar cookies con `httpOnly: true`, `sameSite: "Strict"` y `secure: true` en produccion.

La cookie se configura desde el controlador de sesion:
```js
res.cookie("tokens", token, {
  httpOnly: true,
  sameSite: "Strict",
  secure: env.nodeEnv === "production",
  maxAge: 24 * 60 * 60 * 1000,
});
```

---

## 5. Flujo de autenticacion completo

```
Register/Login
    |
    v
Controller valida datos
    |
    v
Passport estrategia "login" (LocalStrategy)
    |
    v
userRepository.getUserByEmail()
    |
    v
bcrypt.compare(password, user.password)
    |
    v (exito)
generateToken(user) -> JWT
    |
    v
res.cookie("tokens", token, { httpOnly, sameSite, secure })
    |
    v
res.json({ payload: new UserDTO(user) })
    |
    v (siguientes requests)
Cliente envia cookie automaticamente
    |
    v
Passport estrategia "jwt"/"current" (JWTStrategy)
    |
    v
jwt.verify(token, secret) -> payload { id, email, role }
    |
    v
userRepository.getUserByID(payload.id)
    |
    v
req.user = usuario
    |
    v
Middleware authorize() verifica rol si es necesario
    |
    v
Controller ejecuta logica de negocio
```

---

## 6. Personalizacion y buenas practicas

### Seguridad
- **JWT_SECRET** debe ser una cadena larga y aleatoria (min 64 caracteres).
- En produccion, cookie debe tener `secure: true` (solo HTTPS).
- El token de reset de password debe expirar en maximo 1 hora.
- Nunca incluyas la password en el payload del JWT ni en respuestas API.

### Escalabilidad de estrategias
Si necesitas mas metodos de autenticacion (Google OAuth, GitHub, etc.):
```js
passport.use("google", new GoogleStrategy({ ... }, verifyCallback));
```

### Refresh Tokens
Esta plantilla no incluye refresh tokens por simplicidad. Para agregarlos:
1. Crea un modelo `RefreshToken` con `token`, `user`, `expiresAt`.
2. En `generateToken`, tambien genera un refresh token y guardalo en BD.
3. Crea una ruta `POST /api/sessions/refresh` que reciba el refresh token y devuelva un nuevo JWT.
4. El access token puede tener expiracion corta (15 min) y el refresh token larga (7 dias).
