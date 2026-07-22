# Guia de Modelos en Spring Boot con JPA / Oracle

## Introduccion

Los modelos en Spring Boot representan tablas en una base de datos relacional. Son el equivalente a los schemas de Mongoose en Express, pero se definen con anotaciones JPA en lugar de un objeto de schema, y mapean a tablas SQL en lugar de colecciones MongoDB.

## @Entity (Equivalente a mongoose.model())

**Express:**
```js
const userSchema = new mongoose.Schema({...});
const User = mongoose.model("User", userSchema);
```

**Spring Boot:**
```java
@Entity
@Table(name = "USERS")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "user_seq")
    @SequenceGenerator(name = "user_seq", sequenceName = "USER_SEQ", allocationSize = 1)
    private Long id;
    // ...
}
```

`@Entity` le dice a JPA que esta clase se mapea a una tabla. `@Table(name = "USERS")` especifica el nombre de la tabla. `@Id` marca la clave primaria. `@GeneratedValue` con `SEQUENCE` usa una secuencia Oracle para generar IDs numericos.

## @Column (Equivalente a @Field en MongoDB)

Mapea una propiedad Java a una columna SQL:

```java
@Column(name = "FIRST_NAME", nullable = false)
private String firstName;
```

`name` especifica el nombre de la columna (UPPER_SNAKE_CASE por convencion Oracle). `nullable` controla si la columna permite NULL. `unique = true` agrega una constraint UNIQUE.

## @ManyToOne / @JoinColumn (Relaciones entre tablas)

Equivalente a las referencias (`ref`) y poblacion (`populate`) de Mongoose:

```java
@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "USER_ID", nullable = false)
private User user;
```

`@ManyToOne` indica relacion muchos-a-uno. `FetchType.LAZY` retrasa la carga de la entidad relacionada hasta que se accede a ella (evita problemas de rendimiento). `@JoinColumn` especifica la columna foranea.

## @Enumerated (Enums)

```java
@Enumerated(EnumType.STRING)
@Column(name = "ROLE", nullable = false)
private Role role = Role.USER;
```

`EnumType.STRING` guarda el nombre del enum como string en la BD (mas legible que ordinal).

## Secuencias (IDs autoincrementales)

En MongoDB, el `_id` se generaba automaticamente como ObjectId. En Oracle, usamos secuencias:

```java
@Id
@GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "course_seq")
@SequenceGenerator(name = "course_seq", sequenceName = "COURSE_SEQ", allocationSize = 1)
private Long id;
```

`allocationSize = 1` evita saltos en los IDs. `sequenceName` es el nombre de la secuencia en Oracle (se crea automaticamente con `ddl-auto=update`).

## Fechas (LocalDateTime vs Date)

En MongoDB se usaba `Date` con `@CreatedDate`/`@LastModifiedDate`. En JPA usamos `LocalDateTime` de Java 8+ y lo gestionamos manualmente:

```java
@Column(name = "CREATED_AT")
private LocalDateTime createdAt = LocalDateTime.now();

@Column(name = "UPDATED_AT")
private LocalDateTime updatedAt = LocalDateTime.now();
```

## Comparacion directa

| Concepto | Mongoose (Express) | JPA / Spring Boot |
|----------|-------------------|-------------------|
| Definicion | `new mongoose.Schema({})` | `@Entity` + `@Table` + campos Java |
| ID | `_id` (ObjectId auto) | `@Id` + `@GeneratedValue` + `@SequenceGenerator` |
| Tipo ID | String | Long |
| Columna | `name: String` | `@Column(name = "NAME") private String name` |
| Indice unico | `email: { unique: true }` | `@Column(unique = true)` |
| Relacion | `ref: "User"` | `@ManyToOne` + `@JoinColumn` |
| Poblacion | `.populate("user")` | `FetchType.LAZY` (carga automatica) |
| Timestamps | `{ timestamps: true }` | `LocalDateTime` manual |
| Enum | `role: { type: String, enum: [...] }` | `@Enumerated(EnumType.STRING)` |
| Tipo de dato | SchemaTypes | Tipos Java (String, Integer, Long, LocalDateTime, etc.) |

## Resumen

Los modelos en Spring Boot son clases Java con anotaciones JPA. A diferencia de Mongoose donde el schema es un objeto JSON, aqui cada campo es una propiedad de clase con su tipo Java. Hibernate (la implementacion JPA) se encarga de generar el SQL necesario para crear tablas, insertar datos y hacer consultas. La migracion de MongoDB a Oracle implica:
- `@Document` -> `@Entity + @Table`
- `@Id String` -> `@Id Long + @GeneratedValue + @SequenceGenerator`
- `@Field` -> `@Column`
- `@Indexed` -> `@Column(unique = true)`
- `Date` -> `LocalDateTime`
- Referencias manuales -> `@ManyToOne` + `@JoinColumn`
