# Guia: JPA (Oracle) vs MongoDB

## Indice
1. [Conceptos fundamentales](#1-conceptos-fundamentales)
2. [Anotaciones: @Entity vs @Document](#2-anotaciones-entity-vs-document)
3. [IDs: Long + Sequence vs String + ObjectId](#3-ids-long--sequence-vs-string--objectid)
4. [Relaciones: @ManyToOne vs @DBRef](#4-relaciones-manytoone-vs-dbref)
5. [Repositorios: JpaRepository vs MongoRepository](#5-repositorios-jparepository-vs-mongorepository)
6. [Queries: JPQL vs MongoDB JSON queries](#6-queries-jpql-vs-mongodb-json-queries)
7. [Paginacion: diferencias clave](#7-paginacion-diferencias-clave)
8. [Transacciones ACID vs MongoDB](#8-transacciones-acid-vs-mongodb)
9. [Migracion practica: de MongoDB a Oracle](#9-migracion-practica-de-mongodb-a-oracle)
10. [Errores comunes](#10-errores-comunes)

---

## 1. Conceptos fundamentales

| Concepto              | MongoDB                        | Oracle + JPA                          |
|-----------------------|--------------------------------|---------------------------------------|
| Tipo de BD            | NoSQL (documentos)             | SQL (relacional)                      |
| Almacenamiento        | Colecciones de documentos JSON | Tablas con filas y columnas           |
| Schema                | Flexible (cada documento puede tener campos distintos) | Fijo (todas las filas tienen las mismas columnas) |
| Identificador         | `_id` como ObjectId (String)   | `ID` como Long (numerico secuencial)  |
| Relaciones            | `$lookup` / `DBRef` (embebido o referenciado) | `JOIN` entre tablas via FK      |
| Lenguaje de consulta  | JSON (find, aggregate)         | SQL / JPQL                            |
| Transacciones         | Limitadas (multi-documento desde v4.0) | ACID completas (COMMIT/ROLLBACK) |
| Escalabilidad         | Horizontal (sharding nativo)   | Vertical (o licencias caras como RAC) |

### Mentalidad: Documentos vs Tablas

En MongoDB piensas en **documentos** que agrupan toda la informacion relacionada:

```javascript
// MongoDB: un producto con sus reviews embebidos
{
  _id: ObjectId("..."),
  title: "Curso de Java",
  price: 100,
  reviews: [
    { user: "Ana", rating: 5, comment: "Excelente" }
  ]
}
```

En Oracle/JPA piensas en **tablas normalizadas** separadas y relacionadas:

```
COURSES                     ENROLLMENTS                   USERS
┌──────────────┐           ┌──────────────────┐          ┌──────────────┐
│ ID (PK)      │◄──────────┤ COURSE_ID (FK)   │          │ ID (PK)      │
│ NAME         │           │ USER_ID (FK)    │◄──────────┤ FIRST_NAME   │
│ CODE         │           │ ENROLLMENT_DATE │          │ EMAIL        │
│ CREDITS      │           │ STATUS          │          │ PASSWORD     │
└──────────────┘           └──────────────────┘          └──────────────┘
```

---

## 2. Anotaciones: @Entity vs @Document

### Tabla comparativa

| MongoDB (@Document)           | JPA (@Entity)                    | Descripcion                                     |
|------------------------------|----------------------------------|------------------------------------------------|
| `@Document(collection="x")`  | `@Entity` + `@Table(name="X")`  | Mapea la clase a una coleccion/tabla           |
| `@Id` (String)               | `@Id` (Long) + `@GeneratedValue`| Identificador unico                             |
| `@Field("name")`             | `@Column(name="NAME")`           | Mapeo de campo a columna                        |
| `@Indexed`                   | `@Column(unique=true)`           | Indice unico                                    |
| `@DBRef`                     | `@ManyToOne` + `@JoinColumn`     | Referencia a otro documento/tabla               |
| `@Transient`                 | `@Transient`                     | Campo no persistente                            |
| —                            | `@SequenceGenerator`             | Generador de secuencia Oracle                   |
| —                            | `@Enumerated(EnumType.STRING)`   | Enum como string en la BD                        |
| —                            | `@OneToMany(mappedBy="...")`     | Relacion uno a muchos                           |
| —                            | `@JoinColumn(name="FK")`         | Especifica la columna de clave foranea          |

### Ejemplo: Modelo en MongoDB

```java
// En MongoDB con Spring Data:
@Document(collection = "products")
public class Product {
    @Id
    private String id;               // ObjectId autogenerado

    @Field("name")
    private String name;

    @Field("price")
    private Double price;
}
```

### Ejemplo: Modelo en JPA

```java
// En Oracle con Spring Data JPA:
@Entity
@Table(name = "COURSES")
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "course_seq")
    @SequenceGenerator(name = "course_seq", sequenceName = "COURSE_SEQ", allocationSize = 1)
    private Long id;                  // Long generado por secuencia Oracle

    @Column(name = "NAME", nullable = false)
    private String name;

    @Column(name = "CODE", unique = true)
    private String code;
}
```

**Diferencias clave:**
- `@Document` vs `@Entity` + `@Table`: en JPA necesitas ambas anotaciones
- `@Field` vs `@Column`:基本相同, solo cambia el nombre
- En JPA debes especificar `nullable`, `unique`, `length`, etc. en `@Column`
- En MongoDB no hay `@SequenceGenerator` porque los IDs son autogenerados por MongoDB

---

## 3. IDs: Long + Sequence vs String + ObjectId

### MongoDB

```java
// MongoDB: ID es String con ObjectId autogenerado por MongoDB
@Id
private String id;  // "6628f1a2b3c4d5e6f7a8b9c0"

// El ID se asigna automaticamente al guardar
// No necesitas generar el valor tu mismo
```

### Oracle/JPA

```java
// Oracle/JPA: ID es Long generado por una secuencia Oracle
@Id
@GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "course_seq")
@SequenceGenerator(name = "course_seq", sequenceName = "COURSE_SEQ", allocationSize = 1)
private Long id;  // 1, 2, 3, ... (numeros secuenciales)
```

### Comparacion

| Aspecto               | MongoDB (String/ObjectId)        | Oracle/JPA (Long/Sequence)        |
|-----------------------|----------------------------------|-----------------------------------|
| Tipo                  | String (24 chars hex)            | Long (numero entero)              |
| Generacion            | Automatica por MongoDB           | Secuencia Oracle (CREATE SEQUENCE)|
| Orden                 | Cronologico (contiene timestamp) | Secuencial (1, 2, 3...)           |
| Unicidad              | Global (toda la BD)              | Por tabla (cada tabla tiene su seq)|
| URL amigable          | `/api/courses/6628f1a2b3c4`      | `/api/courses/1`                  |
| En el frontend        | String                           | Number (TypeScript: `id: number`) |

### Por que Long y no String?

En JPA los IDs con `@GeneratedValue` usan tipos numericos (`Long`, `Integer`) porque las bases de datos relacionales generan IDs secuenciales con secuencias o auto-increment. Usar String requeriria generar el ID manualmente.

### Secuencia Oracle explicada

```sql
-- Esto crea la secuencia en Oracle (Hibernate lo hace automaticamente con ddl-auto=update)
CREATE SEQUENCE COURSE_SEQ START WITH 1 INCREMENT BY 1;

-- Para obtener el siguiente valor:
SELECT COURSE_SEQ.NEXTVAL FROM DUAL;  -- devuelve 1, luego 2, luego 3...

-- Para ver el valor actual:
SELECT COURSE_SEQ.CURRVAL FROM DUAL;
```

La anotacion `@SequenceGenerator` le dice a Hibernate:
- `name = "course_seq"`: nombre interno para referenciar
- `sequenceName = "COURSE_SEQ"`: nombre real de la secuencia en Oracle
- `allocationSize = 1`: cuantos IDs reserva de una vez (1 = sin saltear numeros)

---

## 4. Relaciones: @ManyToOne vs @DBRef

### DBRef en MongoDB

```java
// MongoDB: referencia a otro documento
@DBRef
private User user;  // Solo guarda el ObjectId del usuario
```

MongoDB guarda esto como:
```json
{
  "user": { "$ref": "users", "$id": ObjectId("...") }
}
```

No hay integridad referencial: si eliminas el usuario, la referencia queda colgando.

### @ManyToOne en JPA

```java
// JPA: relacion real con clave foranea
@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "USER_ID", nullable = false)
private User user;
```

En Oracle, `Enrollment` tiene una columna `USER_ID` que es FOREIGN KEY a la tabla `USERS`:

```sql
ALTER TABLE ENROLLMENTS ADD CONSTRAINT FK_ENROLLMENTS_USER
FOREIGN KEY (USER_ID) REFERENCES USERS(ID);
```

### Comparacion

| Aspecto                  | @DBRef (MongoDB)                | @ManyToOne (JPA)                |
|--------------------------|----------------------------------|----------------------------------|
| Como se guarda           | `{ "$ref": "users", "$id": "..." }` | Columna `USER_ID` con valor numerico |
| Integridad referencial   | No (puede apuntar a documento inexistente) | Si (ON DELETE CASCADE, RESTRICT, etc.) |
| Carga de datos           | Manual (populate() o @DBRef lazy) | Automatica (LAZY o EAGER)       |
| JOIN en queries          | `$lookup` (manual)              | `JOIN` automatico via JPQL      |
| Cardinalidad             | Solo referencia simple           | @ManyToOne, @OneToMany, @OneToOne |
| Performance              | Sin restricciones                | N+1 queries si no usas JOIN FETCH |

### Ejemplo completo: Enrollment con @ManyToOne

```java
@Entity
@Table(name = "ENROLLMENTS")
public class Enrollment {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "enrollment_seq")
    @SequenceGenerator(name = "enrollment_seq", sequenceName = "ENROLLMENT_SEQ", allocationSize = 1)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)   // Carga perezosa de Usuario
    @JoinColumn(name = "USER_ID", nullable = false)
    private User user;                    // En BD: USER_ID = 1

    @ManyToOne(fetch = FetchType.LAZY)   // Carga perezosa de Curso
    @JoinColumn(name = "COURSE_ID", nullable = false)
    private Course course;                // En BD: COURSE_ID = 5

    @Column(name = "STATUS")
    private String status = "ACTIVE";

    // Constructor
    public Enrollment(User user, Course course) {
        this.user = user;
        this.course = course;
    }
}
```

---

## 5. Repositorios: JpaRepository vs MongoRepository

### MongoRepository

```java
// MongoDB
@Repository
public interface ProductRepository extends MongoRepository<Product, String> {
    Page<Product> findByCategory(String category, Pageable pageable);
}
```

### JpaRepository

```java
// Oracle/JPA
@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {
    Page<Course> findByNameContainingIgnoreCase(String name, Pageable pageable);
    List<Course> findByActiveTrue();
}
```

### Diferencias

| Aspecto                  | MongoRepository<Product, String>   | JpaRepository<Course, Long>       |
|--------------------------|-------------------------------------|-----------------------------------|
| Tipo de ID               | `String` (ObjectId)                | `Long` (secuencia Oracle)         |
| Metodos heredados        | `findAll`, `save`, `deleteById`    | `findAll`, `save`, `deleteById`   |
| Paginacion               | `Page<T> findAll(Pageable)`        | `Page<T> findAll(Pageable)`       |
| Metodos derivados        | `findByCategory` → `{ category: ? }` | `findByNameContainingIgnoreCase` → `WHERE name LIKE %?%` |
| Query personalizada      | `@Query("{ 'price': { $gte: ?0 } }")` | `@Query("SELECT c FROM Course c WHERE c.credits > ?1")` |

### Metodos derivados: convencion de nombres

| Nombre del metodo                      | MongoDB traduce a                              | JPA traduce a                                      |
|----------------------------------------|------------------------------------------------|----------------------------------------------------|
| `findByName(String name)`              | `{ name: ?0 }`                                | `WHERE name = ?1`                                  |
| `findByNameContaining(String name)`    | `{ name: { $regex: ?0, $options: 'i' } }`    | `WHERE name LIKE %?1%`                             |
| `findByNameContainingIgnoreCase`       | `{ name: { $regex: ?0, $options: 'i' } }`    | `WHERE LOWER(name) LIKE LOWER(%?1%)`              |
| `findByPriceBetween(Double min, Double max)` | `{ price: { $gte: ?0, $lte: ?1 } }`     | `WHERE price BETWEEN ?1 AND ?2`                   |
| `findByActiveTrue()`                   | `{ active: true }`                             | `WHERE active = true`                              |
| `countByName(String name)`             | `{ name: ?0 }` + count                       | `SELECT COUNT(*) FROM ... WHERE name = ?1`        |
| `deleteByName(String name)`            | `{ name: ?0 }` + delete                      | `DELETE FROM ... WHERE name = ?1`                 |

---

## 6. Queries: JPQL vs MongoDB JSON queries

### MongoDB (Spring Data)

```java
@Repository
public interface CourseRepository extends MongoRepository<Course, String> {

    // Query derivada (Spring genera el JSON)
    List<Course> findByPriceBetween(Double min, Double max);

    // Query manual con JSON
    @Query("{ 'price': { $gte: ?0 }, 'active': true }")
    List<Course> findActiveByMinPrice(Double minPrice);
}
```

### JPA (Spring Data)

```java
@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {

    // Query derivada (Spring genera el SQL)
    List<Course> findByNameContainingIgnoreCase(String name);

    // Query manual con JPQL (no SQL nativo)
    @Query("SELECT c FROM Course c WHERE c.credits >= :minCredits AND c.active = true")
    List<Course> findActiveByMinCredits(@Param("minCredits") Integer minCredits);

    // Query nativa (SQL de Oracle)
    @Query(value = "SELECT * FROM COURSES WHERE CREDITS >= ?1", nativeQuery = true)
    List<Course> findNativeByMinCredits(Integer minCredits);
}
```

### Comparacion de sintaxis

| Accion                     | MongoDB (JSON)                                      | JPA (JPQL / SQL)                                  |
|----------------------------|-----------------------------------------------------|---------------------------------------------------|
| Todos los registros        | `{}`                                                | `SELECT c FROM Course c`                          |
| Filtro por campo           | `{ name: "Java" }`                                  | `WHERE c.name = :name`                            |
| LIKE (busqueda parcial)    | `{ name: { $regex: "Java", $options: "i" } }`      | `WHERE c.name LIKE %:name%`                      |
| Mayor que                  | `{ price: { $gte: 100 } }`                          | `WHERE c.credits >= :min`                         |
| AND                        | `{ price: { $gte: 100 }, active: true }`            | `WHERE c.credits >= :min AND c.active = true`     |
| OR                         | `{ $or: [{ name: "Java" }, { name: "JS" }] }`      | `WHERE c.name = :n1 OR c.name = :n2`              |
| Ordenar                    | `{ price: 1 }` (1 = asc, -1 = desc)                 | `ORDER BY c.credits ASC`                          |
| Limitar                    | `.limit(10)`                                         | `Pageable.of(0, 10)`                              |

---

## 7. Paginacion: diferencias clave

### MongoDB (mongoose-paginate)

```javascript
// Express — mongoose-paginate
const result = await Product.paginate(
  { category: "programacion" },
  { page: 1, limit: 10, sort: { price: 1 } }
);

// Resultado:
{
  docs: [ ... ],          // ← los items
  totalDocs: 45,          // ← total de documentos
  page: 1,                // ← pagina actual (base 1)
  totalPages: 5,          // ← total de paginas
  limit: 10               // ← items por pagina
}
```

### JPA (Spring Data)

```java
// Spring Boot — JPA
Pageable pageable = PageRequest.of(0, 10, Sort.by("credits").ascending());
Page<Course> page = courseRepository.findAll(pageable);

// Resultado:
page.getContent()          // ← los items (EQUIVALENTE a docs)
page.getTotalElements()    // ← total de elementos (EQUIVALENTE a totalDocs)
page.getNumber()           // ← pagina actual (base 0! EQUIVALENTE a page - 1)
page.getTotalPages()       // ← total de paginas (EQUIVALENTE a totalPages)
page.getSize()             // ← items por pagina (EQUIVALENTE a limit)
```

### Mapeo uno a uno

| MongoDB (JS)      | JPA (Java)                 | Nota                                          |
|-------------------|----------------------------|-----------------------------------------------|
| `result.docs`     | `page.getContent()`        | Los datos                                     |
| `result.totalDocs`| `page.getTotalElements()`  | Total de registros en la BD                   |
| `result.page`     | `page.getNumber() + 1`     | ¡JPA usa base 0! Pagina 1 = getNumber() 0    |
| `result.totalPages`| `page.getTotalPages()`    | Total de paginas                              |
| `result.limit`    | `page.getSize()`           | Items por pagina                              |
| `result.hasPrevPage`| `page.hasPrevious()`     | Si hay pagina anterior                        |
| `result.hasNextPage`| `page.hasNext()`         | Si hay pagina siguiente                       |

### En el frontend React

```tsx
// Express + MongoDB (mongoose-paginate)
const { data } = await api.get('/products');
// data.docs → productos
// data.totalDocs → 45

// Spring Boot + JPA (Page)
const { data } = await api.get('/courses');
// data.content → cursos
// data.totalElements → 45
```

**Errores comunes:**
```tsx
// ❌ MAL: seguir usando .docs cuando JPA devuelve .content
setProducts(data.docs);    // undefined!

// ✅ BIEN: usar .content con JPA
setCourses(data.content);
```

---

## 8. Transacciones ACID vs MongoDB

### Transacciones en MongoDB

MongoDB soporta transacciones multi-documento desde v4.0, pero tienen limitaciones:

```javascript
// MongoDB — transaccion con sesion
const session = await mongoose.startSession();
session.startTransaction();
try {
  await product.save({ session });
  await order.save({ session });
  await session.commitTransaction();
} catch (error) {
  await session.abortTransaction();
} finally {
  session.endSession();
}
```

### Transacciones en Oracle/JPA

Oracle tiene transacciones ACID **completas** desde su diseño original:

```java
// JPA — transaccion con @Transactional
@Service
public class EnrollmentService {

    @Transactional  // Si algo falla, ROLLBACK automatico
    public EnrollmentDTO createEnrollment(Long userId, Long courseId) {
        User user = userRepository.findById(userId).orElseThrow();
        Course course = courseRepository.findById(courseId).orElseThrow();

        Enrollment enrollment = new Enrollment(user, course);
        enrollment = enrollmentRepository.save(enrollment);

        // Si esta linea falla, el SAVE anterior se revierte automaticamente
        courseService.decrementAvailableSlots(courseId);

        return new EnrollmentDTO(enrollment);
    }
}
```

### Diferencias

| Aspecto                 | MongoDB                           | Oracle/JPA                         |
|-------------------------|-----------------------------------|------------------------------------|
| Transacciones           | Multi-documento (v4.0+)           | ACID desde siempre                 |
| Aislamiento             | Limitado (readConcern)            | READ_COMMITTED, SERIALIZABLE, etc. |
| Locking                 | Optimista (no locking real)       | Pesimista (SELECT FOR UPDATE)      |
| @Transactional          | No existe nativo                  | Si, integrado en Spring            |
| Rollback automatico     | Manual (try/catch)                | Automatico con @Transactional      |
| Operaciones atomicas    | `$inc`, `$set` son atomicas       | Cada sentencia SQL es atomica      |

---

## 9. Migracion practica: de MongoDB a Oracle

### Paso 1: Cambiar anotaciones del modelo

```java
// ANTES (MongoDB)
@Document(collection = "products")
public class Product {
    @Id
    private String id;
    @Field("name")
    private String name;
}

// DESPUES (Oracle/JPA)
@Entity
@Table(name = "PRODUCTS")
public class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "product_seq")
    @SequenceGenerator(name = "product_seq", sequenceName = "PRODUCT_SEQ", allocationSize = 1)
    private Long id;
    @Column(name = "NAME", nullable = false)
    private String name;
}
```

### Paso 2: Cambiar el repositorio

```java
// ANTES
public interface ProductRepository extends MongoRepository<Product, String> { }

// DESPUES
public interface ProductRepository extends JpaRepository<Product, Long> { }
```

### Paso 3: Actualizar el servicio (IDs String → Long)

```java
// ANTES (MongoDB)
public ProductDTO getById(String id) {
    return repository.findById(id)...
}

// DESPUES (Oracle)
public ProductDTO getById(Long id) {
    return repository.findById(id)...
}
```

### Paso 4: Actualizar el controlador

```java
// ANTES
@GetMapping("/{id}")
public ResponseEntity<?> getById(@PathVariable String id) { ... }

// DESPUES
@GetMapping("/{id}")
public ResponseEntity<?> getById(@PathVariable Long id) { ... }
```

### Paso 5: Actualizar el frontend (TypeScript)

```typescript
// ANTES (MongoDB)
interface Product {
  id: string;  // ObjectId
}

// DESPUES (Oracle)
interface Course {
  id: number;  // Long de Oracle
}
```

### Paso 6: Actualizar paginacion

```typescript
// ANTES (MongoDB)
const { data } = await api.get('/products');
setProducts(data.docs);
// data.totalDocs

// DESPUES (Oracle/JPA)
const { data } = await api.get('/courses');
setCourses(data.content);
// data.totalElements
```

---

## 10. Errores comunes

### 1. Usar String para IDs

```java
// ❌ MAL: JpaRepository requiere el tipo del ID correcto
@Id
private String id;  // Error: JPA no genera String IDs automaticamente

// ✅ BIEN: usar Long con secuencia
@Id
@GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "course_seq")
@SequenceGenerator(name = "course_seq", sequenceName = "COURSE_SEQ", allocationSize = 1)
private Long id;
```

### 2. Olvidar @Column(name = "...")

```java
// ❌ MAL: Hibernate usara el nombre del campo como nombre de columna
private String courseName;  // columna = "COURSE_NAME"

// ✅ BIEN: explicitamente defines el nombre
@Column(name = "NAME")
private String courseName;
```

### 3. Confundir page 0 vs page 1

```java
// ❌ MAL: en MongoDB la pagina 1 es page=1, en JPA es page=0
Pageable pageable = PageRequest.of(1, 10);  // Salta los primeros 10 registros!

// ✅ BIEN: pagina 1 en la UI = page 0 en JPA
Pageable pageable = PageRequest.of(page - 1, size);
// O mejor: el frontend envia base 0 y no restas
Pageable pageable = PageRequest.of(page, size);  // frontend envia page=0
```

### 4. Usar .docs en vez de .content

```typescript
// ❌ MAL: MongoDB devuelve .docs, JPA devuelve .content
const products = data.docs;  // undefined en JPA!

// ✅ BIEN
const courses = data.content;
```

### 5. No manejar LazyInitializationException

```java
// ❌ MAL: cargar @ManyToOne fuera de una transaccion
// Enrollment tiene @ManyToOne(fetch = LAZY) a User
// Fuera de @Transactional, getUser() lanza LazyInitializationException

// ✅ BIEN: inicializar en el DTO constructor (que se ejecuta dentro de la transaccion)
public EnrollmentDTO(Enrollment enrollment) {
    this.userId = enrollment.getUser().getId();    // ok: dentro del mismo @Transactional
    this.userName = enrollment.getUser().getFirstName() + " " + enrollment.getUser().getLastName();
}
```

### 6. Olvidar @Transactional en operaciones de escritura

```java
// ❌ MAL: save() funciona sin @Transactional, pero no hay rollback si falla
public void createEnrollment(...) {
    enrollmentRepository.save(enrollment);
    courseService.decrementSlots(courseId);  // si falla, el enrollment ya se guardo
}

// ✅ BIEN: @Transactional asegura que todo se revierte si algo falla
@Transactional
public void createEnrollment(...) {
    enrollmentRepository.save(enrollment);
    courseService.decrementSlots(courseId);  // si falla, ROLLBACK total
}
```

### 7. Confundir @Column(unique=true) con @Index

```java
// @Column(unique = true) crea una constraint UNIQUE en la BD
@Column(unique = true)
private String code;  // No pueden haber dos cursos con el mismo code

// Para indices no-unicos, usas @Table(indexes = ...)
@Table(name = "COURSES", indexes = {
    @Index(name = "idx_course_name", columnList = "NAME")
})
```

### 8. No cerrar la conexion (aplica a ambos, pero mas critico en Oracle)

Oracle tiene un limite de conexiones simultaneas. Spring Data JPA maneja el pool automaticamente, pero si creas conexiones manuales, debes cerrarlas:

```java
// Spring Data JPA maneja todo automaticamente
// No necesitas abrir/cerrar conexiones manualmente
// Solo usa los repositorios inyectados
```
