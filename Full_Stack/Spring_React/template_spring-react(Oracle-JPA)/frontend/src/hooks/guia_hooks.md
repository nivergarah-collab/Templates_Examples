# Guia de Hooks Personalizados

## ¿Que son los hooks personalizados?

Los hooks personalizados son funciones de JavaScript que reutilizan logica con estado entre componentes. Son la forma de extraer logica repetitiva de los componentes y compartirla de manera limpia.

Siguen dos reglas:
1. Su nombre comienza con "use" (convencion de React)
2. Pueden llamar a otros hooks dentro (useState, useEffect, etc.)

## Ejemplo: useSocket

En `src/hooks/useSocket.ts` encapsulamos toda la logica de conexion WebSocket:

```ts
export function useSocket() {
  const [isConnected, setIsConnected] = useState(false);
  // ... configuracion de Socket.IO, eventos, cleanup
  return { isConnected, onPublishCourses, emitCreateCourse, /* ... */ };
}
```

Sin este hook, cada componente que necesitara WebSocket tendria que:
1. Crear la conexion con la configuracion correcta
2. Manejar el estado de conexion
3. Escuchar eventos y limpiar listeners
4. Desconectarse al desmontar

Con el hook, cualquier componente solo hace:

```tsx
const socket = useSocket();
socket.onPublishCourses((courses) => { /* ... */ });
```

Los eventos han sido adaptados para cursos:
- Emit: `createCourse`, `deleteCourse`
- Escuchar: `publishCourses` (antes publishProducts)

## Ventajas

1. **Reutilizacion**: la misma logica se usa en varios componentes sin duplicar codigo.
2. **Encapsulacion**: los detalles de implementacion (Socket.IO, configuracion) quedan ocultos.
3. **Composicion**: los hooks pueden usar otros hooks, creando abstracciones poderosas.
4. **Pruebas**: la logica aislada es facil de testear.

## Comparacion con JS vanilla

En JavaScript vanilla, hariamos algo como:

```js
// JS vanilla - logica suelta, no encapsulada
const socket = io('/ws', { auth: { token } });
socket.on('connect', () => { /* actualizar UI */ });
// ... y al destruir la pagina:
socket.disconnect();
```

Problemas de este enfoque:
- No hay ciclo de vida automatico (hay que recordar desconectar manualmente)
- El estado de conexion hay que manejarlo globalmente
- Es facil olvidar hacer cleanup y crear memory leaks

Los hooks personalizados resuelven esto atando la logica al ciclo de vida del componente. El `useEffect` con su funcion de cleanup garantiza que la desconexion ocurra automaticamente cuando el componente se desmonta.

En resumen, los hooks personalizados son la herramienta principal para organizar y reutilizar logica con estado en React moderno.
