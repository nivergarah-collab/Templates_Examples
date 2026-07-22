# TypeScript para desarrolladores JavaScript

## Indice
1. [Que es TypeScript?](#1-que-es-typescript)
2. [Tipado basico](#2-tipado-basico)
3. [Interfaces y types](#3-interfaces-y-types)
4. [Genericos](#4-genericos)
5. [React con TypeScript](#5-react-con-typescript)
6. [Configuracion del proyecto](#6-configuracion-del-proyecto)

---

## 1. Que es TypeScript?

TypeScript es **JavaScript con tipos**. No es un lenguaje nuevo, es JS + un sistema de tipos que se ejecuta en TIEMPO DE COMPILACION (no en ejecucion).

```javascript
// JavaScript — funciona, pero puede explotar en runtime
function sumar(a, b) {
  return a + b;
}
sumar(1, "2");  // "12" — nadie te aviso
```

```typescript
// TypeScript — el compilador te avisa ANTES de ejecutar
function sumar(a: number, b: number): number {
  return a + b;
}
sumar(1, "2");  // ❌ Error: Argument of type 'string' is not assignable to parameter of type 'number'
```

### Mitos comunes

| Mito                              | Realidad                                                    |
|-----------------------------------|-------------------------------------------------------------|
| "TypeScript es otro lenguaje"     | Es JS con tipos. Todo JS valido es TS valido.               |
| "Hay que aprender de cero"        | Si sabes JS, sabes 80% de TS. El resto son solo anotaciones.|
| "Ralentiza el desarrollo"         | Los errores aparecen en el editor, no en produccion.        |
| "Es solo para proyectos grandes"  | Es util desde el primer `function`.                         |

### Flujo de trabajo

```
.ts (TypeScript) → tsc compila → .js (JavaScript) → Node.js ejecuta
```

En Vite (como en este proyecto), la compilacion es automatica. Escribes `.tsx` y Vite lo transforma al vuelo.

---

## 2. Tipado basico

### Variables

```typescript
// JS:  let nombre = "Ana";
// TS:  let nombre: string = "Ana";

let nombre: string = "Ana";
let edad: number = 30;
let activo: boolean = true;
let fecha: Date = new Date();
let cualquierCosa: any = "puede ser cualquier tipo";  // any = sin tipo (evitar)

// Inferencia — TS puede deducir el tipo solo
let ciudad = "Santiago";  // TS sabe que es string, no hace falta :string
```

### Arrays

```typescript
let numeros: number[] = [1, 2, 3];
let nombres: Array<string> = ["Ana", "Juan"];  // otra sintaxis
let mixto: (string | number)[] = [1, "dos"];   // union types
```

### Union types

```typescript
let id: string | number;
id = "abc123";  // ok
id = 456;       // ok
id = true;      // ❌ error
```

### Optional (?)

```typescript
// Equivalente a como JS maneja undefined
function saludar(nombre?: string) {
  return `Hola ${nombre ?? "mundo"}`;
}
```

---

## 3. Interfaces y types

Las interfaces son la forma de definir la **forma (shape)** de un objeto.

```typescript
// Sin types — JS puro (peligroso)
function mostrarUsuario(user) {
  console.log(user.name);  // si user no tiene name, explota
}

// Con interfaz — TS te protege
interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  age: number;
  role: 'USER' | 'ADMIN';   // literal union (solo estos valores)
}

function mostrarUsuario(user: User) {
  console.log(user.firstName);  // TS autocompleta y valida
}

// Uso
const usuario: User = {
  id: "1",
  firstName: "Ana",
  lastName: "Lopez",
  email: "ana@mail.com",
  age: 30,
  role: "USER",
};
```

### Interface vs Type

```typescript
// Son casi identicos. La diferencia es semantica.
interface Producto {
  title: string;
  price: number;
}

type Producto = {
  title: string;
  price: number;
};

// Las interfaces se pueden extender, los types no (usando &)
interface ProductoConDescuento extends Producto {
  descuento: number;
}
```

**En este proyecto usamos interfaces** (es el estandar en React + TypeScript).

---

## 4. Genericos

Los genericos son como `Array<T>` donde `T` es un placeholder que se reemplaza al usar.

```typescript
// Sin generico — tienes que hacer una funcion para cada tipo
function identityString(arg: string): string { return arg; }
function identityNumber(arg: number): number { return arg; }

// Con generico — una funcion para todos
function identity<T>(arg: T): T {
  return arg;
}

identity<string>("hola");  // T = string
identity<number>(42);      // T = number
// TS puede inferir: identity("hola") tambien funciona

// Ejemplo real del proyecto: PaginatedResponse<T>
interface PaginatedResponse<T> {
  docs: T[];
  totalDocs: number;
  page: number;
  totalPages: number;
}

// Uso:
const response: PaginatedResponse<Product> = await api.get("/products");
// response.docs es Product[] automaticamente
```

---

## 5. React con TypeScript

### Componente funcional tipado

```tsx
// JSX sin tipos — cualquier prop funciona
function ProductCard({ product }) {
  return <div>{product.title}</div>;
}

// TSX con tipos — las props estan definidas
interface ProductCardProps {
  product: Product;
  onDelete?: (id: string) => void;  // ? = opcional
}

function ProductCard({ product, onDelete }: ProductCardProps) {
  return (
    <div>
      <h3>{product.title}</h3>
      <p>${product.price}</p>
      {onDelete && <button onClick={() => onDelete(product.id)}>Eliminar</button>}
    </div>
  );
}
```

### useState con tipos

```typescript
// TS infiere el tipo del valor inicial
const [count, setCount] = useState(0);  // count es number

// Para valores que empiezan null
const [user, setUser] = useState<User | null>(null);

// Para arrays
const [products, setProducts] = useState<Product[]>([]);
```

### useEffect (igual que JS)

```typescript
// No cambia con TS. Los tipos no afectan los hooks.
useEffect(() => {
  fetchProducts();
}, []);
```

### Event handlers

```typescript
// JS: const handleChange = (e) => setValue(e.target.value);
// TS: necesita el tipo del evento
const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  setValue(e.target.value);
};

const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  // ...
};

const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
  // ...
};
```

---

## 6. Configuracion del proyecto

### Archivos clave

| Archivo           | Funcion                                                    |
|-------------------|------------------------------------------------------------|
| `tsconfig.json`   | Configuracion del compilador TS (target, modulos, strict)  |
| `vite.config.ts`  | Configuracion de Vite (plugins, proxy, build)              |
| `package.json`    | Dependencias (react, react-dom, typescript, @types/*)      |
| `*.tsx`           | Archivos con JSX (React) + TypeScript                      |
| `*.ts`            | Archivos sin JSX (servicios, tipos, utilidades)            |

### Tipos de archivo

```typescript
// .ts — archivo TypeScript sin JSX
// src/services/api.ts
import axios from 'axios';

// .tsx — archivo TypeScript con JSX (React)
// src/pages/LoginPage.tsx
import { useState } from 'react';

function LoginPage() {
  const [email, setEmail] = useState('');
  return <input value={email} onChange={e => setEmail(e.target.value)} />;
}
```

### @types — tipos para librerias JS

Muchas librerias JS no tienen tipos. Para usarlas con TS, necesitas los tipos:

```bash
npm install react           # Libreria JS
npm install @types/react    # Tipos para TS (no necesarios si la lib ya trae tipos)
```

En este proyecto:
- `react`, `react-dom` → tienen tipos incluidos
- `axios` → tiene tipos incluidos
- `socket.io-client` → tiene tipos incluidos

---

## Resumen: lo que cambia de JS a TS

```javascript
// JavaScript
const user = { name: "Ana" };
user.age = 30;
function save(data) { return fetch("/api", { body: data }); }
const items = [1, "dos", true];  // cualquier mezcla
```

```typescript
// TypeScript
interface User { name: string; age?: number; }
const user: User = { name: "Ana" };

function save(data: Record<string, unknown>): Promise<Response> {
  return fetch("/api", { body: JSON.stringify(data) });
}

const items: (string | number)[] = [1, "dos"];  // mezcla controlada
```

**La regla de oro:** Si en JS vale "vale, funciona", en TS vale "si el tipo lo permite, funciona". Al principio los errores de tipo pueden frustrar, pero una vez que los entiendes, **eliminan una clase entera de bugs**.
