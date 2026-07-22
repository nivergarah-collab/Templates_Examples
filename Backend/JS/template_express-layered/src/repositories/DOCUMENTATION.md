# Capa de Repositorios

## Indice

1. [Que es un Repositorio?](#1-que-es-un-repositorio)
2. [Responsabilidades](#2-responsabilidades)
3. [Diferencia entre DAO y Repositorio](#3-diferencia-entre-dao-y-repositorio)
4. [Ejemplo: UserRepository](#4-ejemplo-userrepository)
5. [Buenas practicas](#5-buenas-practicas)

---

## 1. Que es un Repositorio?

El patron **Repositorio** es una capa intermedia entre el DAO y la logica de aplicacion (controladores/servicios). Mientras que el DAO solo ejecuta queries, el repositorio aplica reglas de negocio especificas de la entidad.

### Que vive en el repositorio?

- Normalizacion de datos (lowercase emails, trim whitespace).
- Validacion de unicidad (verificar si el email ya existe).
- Inclusion condicional de campos sensibles (`+password` solo cuando se necesita).
- Logica transaccional simple.
- Mapeo de datos de entrada al formato esperado por el DAO.

---

## 2. Responsabilidades

| Responsabilidad | Ejemplo |
|----------------|---------|
| Normalizar datos de entrada | `email.toLowerCase().trim()` |
| Validar reglas de negocio | Verificar stock > 0 antes de crear producto |
| Gestionar inclusion de campos sensibles | `select: "+password"` solo para login |
| Operaciones atomicas | `$inc: { stock: -quantity }` con condicion |
| Transformar datos entre capas | Convertir `_id` a `id`, formatear fechas |

---

## 3. Diferencia entre DAO y Repositorio

| Aspecto               | DAO (mongoDAO.js / userManager.js / productManager.js) | Repositorio (userRepository.js / productRepository.js) |
|-----------------------|-------------------------------------|----------------------------------------|
| Conoce el modelo      | Si                                  | No (habla solo con el DAO)            |
| Tiene logica de negocio | No                               | Si                                     |
| Normaliza datos       | No                                  | Si                                     |
| Se puede reutilizar entre proyectos | Si (es generico) | No (especifico del proyecto) |
| Se mockea en pruebas  | Raramente                           | Frecuentemente                         |

---

## 4. Ejemplos incluidos en la plantilla

### UserRepository (`src/repositories/userRepository.js`)

```js
async getUserByEmail(email) {
  const normalized = email.toLowerCase().trim();
  return userManager.getOne({ email: normalized }, { select: "+password" });
}
```

### ProductRepository (`src/repositories/productRepository.js`)

Incluye metodos adicionales como `reserveStock` y `restoreStock` para operaciones atomicas de inventario:

```js
async reserveStock(pid, quantity) {
  // Solo descuenta si hay stock suficiente (condicion atomica)
  return productManager.model.findOneAndUpdate(
    { _id: pid, stock: { $gte: quantity } },
    { $inc: { stock: -quantity } },
    { new: true }
  );
}
```

### Flujo tipico con repositorio

```
Controller recibe req.body
    |
    v
Controller llama a repository.create(userData)
    |
    v
Repository: normaliza email, verifica que no exista duplicado
    |
    v
Repository llama a manager.create(data)
    |
    v
Manager (DAO) ejecuta Model.create(data)
    |
    v
Repository: transforma resultado si es necesario
    |
    v
Devuelve al controlador
```

---

## 5. Buenas practicas

- **Un repositorio por entidad.** No mezcles logica de usuarios y productos en el mismo repositorio.
- **El repositorio no debe importar modelos directamente.** Siempre a traves del DAO.
- **No pongas logica HTTP en el repositorio.** No recibe req/res, no setea cookies.
- **Metodos con nombres semanticos.** `getUserByEmail` es mejor que `getOne`.
- **Si el DAO ya resuelve el caso, no agregues logica innecesaria en el repositorio.** Simplemente delega.
