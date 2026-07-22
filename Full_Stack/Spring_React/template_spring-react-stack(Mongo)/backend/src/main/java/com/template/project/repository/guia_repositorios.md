# Guia de Repositorios en Spring Boot

## Introduccion

Los repositorios en Spring Boot son la capa de acceso a datos. Extienden `MongoRepository` y heredan automaticamente metodos CRUD, ademas de permitir consultas personalizadas basadas en el nombre del metodo.

## MongoRepository (Equivalente a MongoDAO en Express)

**Express:**
```js
class MongoDAO {
    constructor(model) {
        this.model = model;
    }
    async findAll() { return this.model.find(); }
    async findById(id) { return this.model.findById(id); }
    async save(data) { return this.model.create(data); }
    async deleteById(id) { return this.model.findByIdAndDelete(id); }
}
const userDAO = new MongoDAO(User);
```

**Spring Boot:**
```java
@Repository
public interface UserRepository extends MongoRepository<User, String> {
    // Metodos CRUD heredados automaticamente
}
```

No necesitas implementar los metodos CRUD — `MongoRepository` los provee:
- `save(entity)` → Inserta o actualiza
- `findById(id)` → Busca por ID
- `findAll()` → Obtiene todos
- `deleteById(id)` → Elimina por ID
- `count()` → Cuenta documentos
- `existsById(id)` → Verifica existencia

## Metodos derivados del nombre (Query Methods)

Spring Data genera consultas MongoDB basadas en el nombre del metodo:

```java
public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
}
```

**Convenciones de nomenclatura:**
- `findBy{Propiedad}` → Busca por propiedad
- `findBy{Propiedad}And{Propiedad}` → Multiples criterios
- `findBy{Propiedad}Or{Propiedad}` → OR
- `existsBy{Propiedad}` → Verifica existencia
- `countBy{Propiedad}` → Cuenta coincidencias
- `deleteBy{Propiedad}` → Elimina coincidencias

## @Query (Consultas personalizadas)

Para consultas complejas, puedes usar `@Query` con MongoDB JSON syntax:

```java
@Query("{ 'price': { $gte: ?0, $lte: ?1 } }")
List<Product> findByPriceRange(double min, double max);
```

## Pageable (Paginacion)

En Express, la paginacion se hacia manualmente con `skip` y `limit`:
```js
const products = await Product.find()
    .skip(page * size)
    .limit(size);
```

En Spring Boot, usamos `Pageable`:
```java
Page<Product> findByCategory(String category, Pageable pageable);
```

Y se usa asi:
```java
Pageable pageable = PageRequest.of(page, size, Sort.by("title"));
Page<Product> page = repository.findByCategory(category, pageable);
// page.getContent() → Lista de productos
// page.getTotalPages() → Total de paginas
// page.getTotalElements() → Total de documentos
```

## Comparacion directa

| Concepto | Express (MongoDAO) | Spring Boot |
|----------|-------------------|-------------|
| Declaracion | `class MongoDAO` | `interface extends MongoRepository` |
| CRUD | Implementar manualmente | Heredado automaticamente |
| Consultas personalizadas | Metodos manuales | Query methods por nombre |
| Paginacion | `skip()` + `limit()` | `Pageable` + `Page` |
| Sort | `.sort()` | `Sort.by()` / `PageRequest.of()` |
| Transacciones | MongoDB sessions | `@Transactional` |

## Resumen

Los repositorios de Spring Data MongoDB eliminan gran parte del codigo boilerplate que se escribia en Express. Al extender `MongoRepository`, obtienes CRUD completo sin implementacion. Y con los query methods, las consultas personalizadas se definen simplemente con el nombre del metodo.
