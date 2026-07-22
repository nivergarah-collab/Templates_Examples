# Capa de Acceso a Datos (DAO)

## Indice

1. [Que es un DAO?](#1-que-es-un-dao)
2. [MongoDAO — Clase base generica](#2-mongodaomdashclase-base-generica)
3. [Managers especificos](#3-managers-especificos)
4. [Modelos Mongoose](#4-modelos-mongoose)
5. [Flujo de datos completo](#5-flujo-de-datos-completo)
6. [Personalizacion](#6-personalizacion)

---

## 1. Que es un DAO?

**Data Access Object (DAO)** es un patron que aísla la capa de persistencia del resto de la aplicacion. Su responsabilidad es unicamente ejecutar operaciones CRUD contra la base de datos.

### Por que usarlo?

| Problema                           | Solucion DAO                              |
|------------------------------------|-------------------------------------------|
| Logica de negocio mezclada con queries | DAO solo tiene queries, logica en repositorios |
| Cambiar de BD requiere reescribir todo | Solo cambia el DAO, el resto no se entera |
| Codigo repetido (find, findOne, etc.) | MongoDAO base con metodos genericos       |
| Pruebas dificiles                  | DAO se puede mockear facilmente           |

### Reglas de la capa DAO

1. Solo recibe y devuelve datos planos (objetos JS, sin req/res).
2. No tiene logica de validacion de negocio (eso es del repositorio).
3. No sabe que existe HTTP, cookies, ni sesiones.
4. Cada DAO se especializa en una sola entidad (UserManager → users).

---

## 2. MongoDAO — Clase base generica

**Archivo:** `src/dao/mongoDAO.js`

### Metodos

| Metodo               | Descripcion                                                      |
|----------------------|------------------------------------------------------------------|
| `getAll(filter, opts)` | Lista documentos con filtro, paginacion, populate, select, sort |
| `getOne(filter, opts)` | Busca un documento (el primero que coincida)                    |
| `create(data)`        | Crea un documento                                                |
| `update(filter, data)`| Actualiza y devuelve el documento modificado                     |
| `delete(filter)`      | Elimina y devuelve el documento eliminado                        |

### Opciones de `getAll` y `getOne`

```js
{
  populate: "cart",             // string o array para .populate()
  select: "first_name email",   // campos a incluir/excluir
  sort: { createdAt: -1 },      // criterio de ordenamiento
  skip: 0,                      // offset para paginacion
  limit: 50,                    // limite de documentos por pagina
  lean: true,                   // true = objetos JS planos (mas rapido)
  withCount: true               // solo getAll: incluye total de documentos
}
```

### Nota sobre `lean: true`

Mongoose devuelve objetos Mongoose complejos por defecto. Con `lean: true` obtienes objetos JS planos, mas rapidos y faciles de serializar. La contrapartida es que pierdes metodos como `save()`, `validate()`, etc. Como el DAO solo lee datos, `lean` es seguro.

---

## 3. Managers especificos

Cada entidad tiene su propio DAO que extiende `MongoDAO`:

```
MongoDAO (base)
  ├── UserManager       → userModel
  ├── ProductManager    → productModel (con mongoose-paginate-v2)
  └── ... (agrega aqui los tuyos)
```

### Ejemplo: ProductManager (incluido en la plantilla)

```js
import { MongoDAO } from "./mongoDAO.js";
import productModel from "./models/productModel.js";

class ProductManager extends MongoDAO {
  constructor() { super(productModel); }
}
export const productManager = new ProductManager();
```

Si necesitas una operacion muy especifica que no cubre `MongoDAO` (ej. agregacion con pipeline), agregala como metodo propio:

```js
class ProductManager extends MongoDAO {
  async getLowStock(threshold) {
    return this.model.find({ stock: { $lte: threshold } }).lean();
  }
}
```

---

## 4. Modelos Mongoose

**Ubicacion:** `src/dao/models/`

Cada modelo define el esquema, validaciones e indices de una coleccion.

### Buenas practicas

- Usa `timestamps: true` en todos los modelos (agrega `createdAt` y `updatedAt` automaticamente).
- Campos sensibles como password deben tener `select: false`.
- Los `enum` deben mantenerse sincronizados con la logica de autorizacion.
- Usa mensajes de error descriptivos en `required` para mejor debug.

### Indices

El indice `unique: true` en `email` garantiza que no haya duplicados a nivel de BD. Cuando uses `findOneAndUpdate` con `runValidators: true`, las validaciones del esquema se ejecutan tambien en updates.

---

## 5. Flujo de datos completo

```
Cliente HTTP
    ↓
Router (valida metodo + parametros)
    ↓
Middleware (autenticacion, autorizacion)
    ↓
Controller (valida request, arma response)
    ↓
Service / Repository (logica de negocio, validaciones)
    ↓
DAO (ejecuta query en MongoDB)
    ↓
Model (esquema Mongoose)
    ↓
MongoDB
```

---

## 6. Personalizacion

### Agregar una nueva entidad

1. Crea el modelo en `src/dao/models/`.
2. Crea el manager en `src/dao/` que extienda `MongoDAO`.
3. Crea el repositorio en `src/repositories/`.
4. Crea el controlador en `src/controllers/`.
5. Crea las rutas en `src/routes/`.
6. Registra las rutas en `src/app.js`.

### Consultas nativas de MongoDB

Si `MongoDAO` no es suficiente, puedes acceder a `this.model` directamente:

```js
class CustomManager extends MongoDAO {
  async aggregate(pipeline) {
    return this.model.aggregate(pipeline).exec();
  }
}
```

### Cambiar de base de datos

Para cambiar a SQL (PostgreSQL, MySQL) solo necesitas reescribir los metodos de `MongoDAO`. Los managers, repositorios, servicios y controladores no cambian porque dependen de la interfaz, no de la implementacion.
