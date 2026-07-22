# Métodos principales de Mongoose Model

El objeto que devuelve `mongoose.model("nombre", schema)` hereda estos métodos:

## Lectura

| Método | Uso |
|--------|-----|
| `find(filter)` | Trae todos los documentos que coincidan con el filtro |
| `findById(id)` | Busca un documento por su `_id` |
| `findOne(filter)` | Trae el primer documento que coincida |
| `countDocuments(filter)` | Cuenta cuántos documentos coinciden |

## Escritura / Modificación

| Método | Uso |
|--------|-----|
| `create(doc)` | Inserta uno o varios documentos nuevos |
| `insertMany([...])` | Inserta un array de documentos |
| `updateOne(filter, update)` | Actualiza **el primero** que coincida |
| `updateMany(filter, update)` | Actualiza **todos** los que coincidan |
| `findOneAndUpdate(filter, update)` | Busca y actualiza en un solo paso |
| `findByIdAndUpdate(id, update)` | Busca por `_id` y actualiza |
| `deleteOne(filter)` | Elimina **el primero** que coincida |
| `deleteMany(filter)` | Elimina **todos** los que coincidan |
| `findOneAndDelete(filter)` | Busca y elimina en un solo paso |
| `findByIdAndDelete(id)` | Busca por `_id` y elimina |

## Agregación

| Método | Uso |
|--------|-----|
| `aggregate(pipeline)` | Ejecuta un pipeline de agregación de MongoDB |

## Población (relaciones)

| Método | Uso |
|--------|-----|
| `populate("campoRef")` | Reemplaza un campo `ObjectId` con el documento referenciado |

---

## Patrón general

```
find / create / update / delete  (CRUD)
  ├── One → opera sobre un solo documento
  └── Many → opera sobre todos los que coincidan
       └── findXxx → combina búsqueda + operación en un paso
```
