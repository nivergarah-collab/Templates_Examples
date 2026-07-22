# Guia de React + TypeScript

## Introduccion

React es una biblioteca de JavaScript para construir interfaces de usuario. A diferencia de Handlebars (donde el servidor genera HTML completo y lo envia al cliente), React renderiza los componentes en el navegador del usuario. Esto se conoce como Single Page Application (SPA): una sola carga de pagina inicial y luego todo se actualiza dinamicamente.

## JSX

JSX es una extension de JavaScript que permite escribir HTML dentro de codigo JavaScript. Se ve asi:

```tsx
const elemento = <h1>Hola, mundo!</h1>;
```

A diferencia de Handlebars donde usabas `{{variable}}`, en JSX usas `{variable}` para interpolar valores.

## Virtual DOM

React mantiene una representacion virtual del DOM real. Cuando el estado de un componente cambia, React calcula la diferencia (diff) entre el DOM virtual anterior y el nuevo, y solo actualiza las partes necesarias del DOM real. Esto hace que las actualizaciones sean mucho mas eficientes que manipular el DOM directamente.

## Componentes funcionales

En React moderno se usan componentes funcionales (funciones de JavaScript que retornan JSX). Antes se usaban clases, pero desde los hooks (React 16.8) las funciones son la norma.

```tsx
function Saludo(props: { nombre: string }) {
  return <h1>Hola, {props.nombre}</h1>;
}
```

En Handlebars tenias templates separados del codigo JS. En React, el markup y la logica viven juntos en el mismo archivo.

## Props y State

- **Props**: datos que el componente padre le pasa al hijo. Son de solo lectura. Equivalentes a las variables que le pasabas a un template de Handlebars.
- **State**: datos internos del componente que pueden cambiar en el tiempo. Cuando el state cambia, el componente se re-renderiza automaticamente.

## Hooks

Los hooks son funciones especiales que permiten "enganchar" funcionalidad de React a los componentes funcionales.

### useState

Permite agregar estado a un componente:

```tsx
const [contador, setContador] = useState(0);
```

`contador` es el valor actual, `setContador` es la funcion para actualizarlo. Llamar a `setContador(nuevoValor)` automaticamente re-renderiza el componente.

### useEffect

Ejecuta efectos secundarios (llamadas a API, suscripciones, timers). Se ejecuta despues de que el componente se renderiza.

```tsx
useEffect(() => {
  fetch('/api/data').then(res => res.json()).then(setData);
}, []); // El array vacio significa "solo al montar"
```

Comparado con Handlebars: en SSR los datos se cargan antes de renderizar. En React, los datos se cargan despues del render inicial y se muestra un estado de carga mientras tanto.

### useContext

Permite acceder a un contexto global sin pasar props manualmente por cada nivel del arbol de componentes.

## TypeScript

TypeScript agrega tipos a JavaScript. Los tipos se definen con `interface` o `type`:

```tsx
interface Usuario {
  id: number;        // En JPA/Oracle los IDs son Long (number), no string
  email: string;
  role: 'USER' | 'ADMIN' | 'TEACHER';
}
```

Esto permite detectar errores en tiempo de compilacion (antes de ejecutar el codigo). En JS vanilla, estos errores solo aparecerian en runtime.

## React Router

React Router v6 maneja la navegacion del lado del cliente:

- `BrowserRouter`: envuelve toda la app y sincroniza la UI con la URL.
- `Routes` y `Route`: definen que componente se renderiza segun la ruta.
- `Outlet`: lugar donde se renderiza el contenido de rutas anidadas.
- `useNavigate`: funcion para navegar programaticamente.
- `Link`: componente para navegacion declarativa (similar a `<a>` pero sin recargar la pagina).

## Ciclo de vida

En componentes funcionales, el ciclo de vida se maneja con `useEffect`:

- **Montaje**: `useEffect(() => { ... }, [])`
- **Actualizacion**: `useEffect(() => { ... }, [dependencia])`
- **Desmontaje**: `useEffect(() => { return () => { ... } }, [])` (la funcion de retorno se ejecuta al desmontar)

## Handlebars (SSR) vs React (CSR)

| Caracteristica | Handlebars (SSR) | React (CSR) |
|---|---|---|
| Renderizado | En el servidor | En el navegador |
| HTML | Generado completo por request | Generado y manejado por JS |
| Navegacion | Cada click recarga la pagina | Sin recarga, solo cambia el contenido |
| Estado | Se pasa en cada request | Se mantiene en memoria |
| UX | Parpadeo en cada navegacion | Fluido, tipo app nativa |
| SEO | Bueno (HTML completo) | Requiere SSR o SSG |
| Primera carga | Rapida (HTML listo) | Lenta (descarga JS) |

En resumen: React permite construir aplicaciones interactivas y fluidas donde el estado persiste entre navegaciones, a costo de una mayor complejidad inicial y una carga inicial mas pesada.
