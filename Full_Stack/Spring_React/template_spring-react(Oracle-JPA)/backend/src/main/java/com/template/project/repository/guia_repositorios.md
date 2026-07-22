# Guia de Repositorios en Spring Boot con JPA

## Introduccion

Los repositorios en Spring Boot son la capa de acceso a datos. Extienden `JpaRepository` y heredan automaticamente metodos CRUD, ademas de permitir consultas personalizadas basadas en el nombre del metodo (Query Methods). Antes usabamos `MongoRepository` para MongoDB; ahora usamos `JpaRepository` para Oracle.

## JpaRepository (Equivalente a MongoDAO en Express)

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

**Spring Boot (con JPA):**
```java
@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    // Metodos CRUD heredados automaticamente
}
```

No necesitas implementar los metodos CRUD -- `JpaRepository` los provee:
- `save(entity)` -> `INSERT` o `UPDATE`
- `findById(id)` -> `SELECT ... WHERE id = ?`
- `findAll()` -> `SELECT * FROM table`
- `deleteById(id)` -> `DELETE ... WHERE id = ?`
- `count()` -> `SELECT COUNT(*) FROM table`
- `existsById(id)` -> `SELECT COUNT(*) ... WHERE id = ?`

## Metodos derivados del nombre (Query Methods)

Spring Data genera consultas SQL basadas en el nombre del metodo:

```java
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);       // SELECT ... WHERE email = ?
    boolean existsByEmail(String email);             // SELECT COUNT ... WHERE email = ?
}
```

**Convenciones de nomenclatura:**
- `findBy{Propiedad}` -> Busca por propiedad
- `findBy{Propiedad}And{Propiedad}` -> Multiples criterios (AND)
- `findBy{Propiedad}Or{Propiedad}` -> OR
- `findBy{Propiedad}ContainingIgnoreCase` -> LIKE %valor% (case insensitive)
- `existsBy{Propiedad}` -> Verifica existencia
- `countBy{Propiedad}` -> Cuenta coincidencias
- `deleteBy{Propiedad}` -> Elimina coincidencias

## @Query (Consultas personalizadas JPQL)

Para consultas complejas, puedes usar `@Query` con JPQL:

```java
@Query("SELECT c FROM Course c WHERE c.credits >= :minCredits")
List<Course> findByMinCredits(@Param("minCredits") int minCredits);
```

## Pageable (Paginacion)

En Express, la paginacion se hacia manualmente con `skip` y `limit`:
```js
const courses = await Course.find()
    .skip(page * size)
    .limit(size);
```

En Spring Boot, usamos `Pageable`:
```java
Page<Course> findByNameContainingIgnoreCase(String name, Pageable pageable);
```

Y se usa asi:
```java
Pageable pageable = PageRequest.of(page, size);
Page<Course> page = repository.findByNameContainingIgnoreCase("math", pageable);
// page.getContent() -> Lista de cursos
// page.getTotalPages() -> Total de paginas
// page.getTotalElements() -> Total de registros
```

## Diferencia clave: MongoRepository vs JpaRepository

| Aspecto | MongoRepository (antes) | JpaRepository (ahora) |
|---------|------------------------|----------------------|
| Base de datos | MongoDB (NoSQL) | Oracle (SQL) |
| Tipo de ID | String (ObjectId) | Long (numerico) |
| Generacion ID | Automatica (MongoDB) | Secuencias Oracle |
| Consultas | JSON/BSON | SQL/JPQL |
| Transacciones | MongoDB sessions | @Transactional + JPA |
| Relaciones | Referencias manuales | @ManyToOne, @JoinColumn |
| Metodos heredados | save, findById, findAll, deleteById | save, findById, findAll, deleteById, flush, saveAndFlush |

## Comparacion directa

| Concepto | Express (MongoDAO) | Spring Boot |
|----------|-------------------|-------------|
| Declaracion | `class MongoDAO` | `interface extends JpaRepository` |
| CRUD | Implementar manualmente | Heredado automaticamente |
| Consultas personalizadas | Metodos manuales | Query methods por nombre |
| Paginacion | `skip()` + `limit()` | `Pageable` + `Page` |
| Sort | `.sort()` | `Sort.by()` / `PageRequest.of()` |
| Transacciones | MongoDB sessions | `@Transactional` |

## Resumen

Los repositorios de Spring Data JPA eliminan gran parte del codigo boilerplate que se escribia en Express o incluso con MongoDB. Al extender `JpaRepository`, obtienes CRUD completo sin implementacion. Y con los query methods, las consultas personalizadas se definen simplemente con el nombre del metodo. La migracion de `MongoRepository` a `JpaRepository` es directa: solo cambia la interfaz base y el tipo del ID de `String` a `Long`.
