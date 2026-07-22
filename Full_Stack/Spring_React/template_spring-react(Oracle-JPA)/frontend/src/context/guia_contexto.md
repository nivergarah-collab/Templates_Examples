# Guia de React Context API

## ¿Que es Context?

Context es una caracteristica de React que permite compartir datos entre componentes sin tener que pasar props manualmente a traves de cada nivel del arbol. Es util para datos "globales" como el usuario autenticado, el tema visual, o el idioma.

## El problema que resuelve

Sin Context, si queremos pasar el usuario desde el componente raiz hasta un componente anidado, tendriamos que hacer "prop drilling":

```tsx
<App>
  <Layout user={user}>
    <Navbar user={user} />
    <Main user={user}>
      <Profile user={user} />
    </Main>
  </Layout>
</App>
```

Esto es tedioso y dificil de mantener. Context permite que cualquier componente acceda al usuario directamente.

## Componentes de Context

### createContext

Crea el contexto con un valor inicial:

```tsx
export const AuthContext = createContext<AuthContextType>({} as AuthContextType);
```

### Provider

El componente Provider envuelve el arbol y provee el valor del contexto:

```tsx
<AuthContext.Provider value={{ user, token, login, logout }}>
  {children}
</AuthContext.Provider>
```

### useContext

Hook que permite a cualquier componente consumir el contexto:

```tsx
const { user, logout } = useContext(AuthContext);
```

En `src/context/AuthContext.tsx` usamos este patron. El `AuthProvider` mantiene el estado del usuario y el token, y provee metodos como `login()`, `register()`, y `logout()`. Cualquier componente en la aplicacion puede llamar a `useContext(AuthContext)` para acceder a estos valores.

NOTA: El `user.id` es de tipo `number` (Long de Oracle/JPA), no `string` como en MongoDB. Ademas, ahora se persiste el usuario completo en localStorage bajo la clave `user` (JSON.stringify) para mantener la sesion entre recargas.

## Comparacion con JS vanilla

En JavaScript vanilla sin frameworks, el estado global se maneja con variables globales o patrones como el Module Pattern:

```js
// JS vanilla - estado global mutable y propenso a errores
window.estado = { usuario: null };
```

Problemas:
- No hay reactividad (cambiar la variable no actualiza la UI)
- Riesgo de colisiones de nombres
- Dificil de rastrear quien modifica el estado

React Context proporciona una forma estructurada, reactiva y predecible de manejar estado global. Cuando el valor del contexto cambia, todos los componentes que lo consumen se re-renderizan automaticamente.

## Limitaciones

Context no esta disenado para estado que cambia frecuentemente (como formularios). Para eso se usan estados locales con `useState`. Tampoco reemplaza herramientas de manejo de estado complejo como Redux, aunque para aplicaciones medianas como esta es suficiente.
