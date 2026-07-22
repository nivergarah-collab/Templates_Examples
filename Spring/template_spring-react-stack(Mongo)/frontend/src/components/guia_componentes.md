# Guia de Componentes en React

## Composicion de componentes

React se basa en la composicion: componentes pequenos y enfocados se combinan para construir interfaces complejas. Cada componente es una funcion que recibe `props` y retorna JSX (markup).

En este proyecto, la jerarquia es:

```
App
├── AuthProvider (contexto)
├── LoginPage
├── RegisterPage
└── Layout
    ├── Navbar
    └── Outlet (contenido de la ruta)
        ├── ProductsPage
        │   ├── ProductCard
        │   └── Pagination
        ├── ProfilePage
        ├── RealTimeProductsPage
        │   └── ProductCard
        └── NotFoundPage
```

## Props

Los props son la forma de pasar datos de un componente padre a un hijo. Con TypeScript, definimos la interfaz de las props para tener tipado seguro:

```tsx
interface ProductCardProps {
  product: Product;
  showDelete?: boolean;
  onDelete?: (id: string) => void;
}

function ProductCard({ product, showDelete, onDelete }: ProductCardProps) {
  return <div>{product.title}</div>;
}
```

## Children

`children` es un prop especial que representa el contenido entre las etiquetas de apertura y cierre:

```tsx
<ProtectedRoute>
  <ProfilePage />  {/* <-- esto es children */}
</ProtectedRoute>
```

## Estilos con CSS plano

No usamos Tailwind ni librerias de UI. Los estilos se definen en `src/styles/index.css` usando clases CSS normales. Cada componente aplica clases con el atributo `className`:

```tsx
<div className="product-card">
  <h3 className="product-card-title">{product.title}</h3>
</div>
```

Ventajas de este enfoque:
- Sin dependencias adicionales
- Control total sobre los estilos
- Familiar para quien viene de HTML/CSS clasico
- Mas facil de debuggear

## Layout como ejemplo

El componente `Layout` es un ejemplo de composicion. Renderiza un `Navbar` fijo y un `<Outlet />` que React Router reemplaza con el contenido de la ruta activa:

```tsx
function Layout() {
  return (
    <div className="layout">
      <Navbar />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
```

## Navbar como ejemplo

`Navbar` muestra como un componente puede adaptarse segun el contexto (usuario autenticado o no, rol admin o user). Usa `useContext` para acceder al estado global de autenticacion y condicionalmente muestra diferentes enlaces.

## Patrones clave

1. **Componentes presentacionales**: solo renderizan props (ProductCard, Pagination)
2. **Componentes contenedores**: manejan estado y logica (ProductsPage, RealTimeProductsPage)
3. **Componentes de layout**: estructuran la pagina (Layout)
4. **Componentes de utilidad**: funcionalidad transversal (ProtectedRoute)

Cada componente tiene una responsabilidad unica y claramente definida. Esto facilita el mantenimiento, las pruebas y la reutilizacion.
