# Guia de Tipos en TypeScript

## ¿Que es TypeScript y por que usamos tipos?

TypeScript es un superconjunto de JavaScript que anade tipos estaticos. En JavaScript vanilla, las variables pueden contener cualquier tipo de valor y cambiar de tipo en cualquier momento. Esto es flexible pero propenso a errores:

```js
// JS vanilla - el error solo aparece en runtime
function sumar(a, b) {
  return a + b;
}
sumar("2", 3); // "23" en vez de 5
```

Con TypeScript, definimos los tipos y el compilador detecta estos errores antes de ejecutar:

```ts
function sumar(a: number, b: number): number {
  return a + b;
}
sumar("2", 3); // Error en compilacion: "2" no es number
```

## Interfaces

Las interfaces definen la "forma" de un objeto. Son la herramienta principal para tipar objetos en TypeScript:

```ts
interface Usuario {
  id: string;
  email: string;
  role: 'USER' | 'ADMIN';
}
```

Esto asegura que cualquier objeto `Usuario` tenga exactamente esas propiedades con esos tipos. Si intentas acceder a `usuario.nombre` (que no existe), TypeScript te avisara.

En `src/types/index.ts` definimos todas las interfaces de la aplicacion: `User`, `Product`, `LoginRequest`, `RegisterRequest`, `AuthResponse`, y `PaginatedResponse<T>`.

## Tipos (type)

Ademas de `interface`, existe `type`. Ambos son similares, pero `type` puede representar uniones y tipos mas complejos:

```ts
type ID = string | number;
type Status = 'activo' | 'inactivo';
```

En general, usamos `interface` para objetos y `type` para uniones o alias simples.

## Enumeraciones

Las enums permiten definir un conjunto de valores con nombre:

```ts
enum Role {
  USER = 'USER',
  ADMIN = 'ADMIN',
}
```

En este proyecto usamos union de strings literales (`'USER' | 'ADMIN'`) en vez de enum para simplificar.

## Genericos

Los genericos permiten crear componentes reutilizables que funcionan con cualquier tipo:

```ts
interface PaginatedResponse<T> {
  docs: T[];
  totalDocs: number;
  page: number;
}
```

`<T>` es un placeholder para cualquier tipo. `PaginatedResponse<Product>` significa "una respuesta paginada donde docs es un array de Product".

## Diferencia con PropTypes

En React con JS vanilla se usa PropTypes para validar props en runtime. PropTypes solo advierte en consola durante desarrollo. TypeScript, en cambio, valida tipos en compilacion y tambien provee autocompletado en el editor. TypeScript es mas estricto y completo.

## Beneficios

1. **Deteccion temprana de errores**: los errores aparecen al escribir codigo, no al ejecutarlo.
2. **Autocompletado**: el editor sabe que propiedades tiene un objeto.
3. **Documentacion viva**: el codigo se documenta a si mismo.
4. **Refactorizacion segura**: cambiar una interface actualiza todos los lugares que la usan.
