# Guia de Modelos en Spring Boot con MongoDB

## Introduccion

Los modelos en Spring Boot representan documentos en MongoDB. Son el equivalente a los schemas de Mongoose en Express, pero se definen con anotaciones Java en lugar de un objeto de schema.

## @Document (Equivalente a mongoose.model())

**Express:**
```js
const userSchema = new mongoose.Schema({...});
const User = mongoose.model("User", userSchema);
```

**Spring Boot:**
```java
@Document(collection = "users")
public class User {
    @Id
    private String id;
    // ...
}
```

`@Document(collection = "users")` le dice a Spring que esta clase se mapea a la coleccion "users" de MongoDB.

## @Id (Equivalente a _id de Mongoose)

Marca el campo que sera el identificador unico del documento. Spring Data MongoDB usa `String` como tipo por defecto (MongoDB ObjectId).

## @Field (Equivalente a field en Mongoose)

Permite especificar el nombre del campo en MongoDB si es diferente al nombre de la propiedad Java:

```java
@Field("precio")
private double price;
```

## @Indexed (Equivalente a index en Mongoose)

Crea un indice en MongoDB para el campo:

```java
@Indexed(unique = true)
private String email;
```

Equivalente a: `email: { type: String, unique: true, index: true }` en Mongoose.

## @CreatedDate / @LastModifiedDate (Equivalente a timestamps: true)

**Express:**
```js
const schema = new mongoose.Schema(
    { ... },
    { timestamps: true }
);
// Crea createdAt y updatedAt automaticamente
```

**Spring Boot:**
```java
@CreatedDate
private Date createdAt;

@LastModifiedDate
private Date updatedAt;
```

Requiere `@EnableMongoAuditing` en la clase principal de la aplicacion para funcionar.

## Comparacion directa

| Concepto | Mongoose (Express) | Spring Boot |
|----------|-------------------|-------------|
| Definicion | `new mongoose.Schema({})` | `@Document` + campos Java |
| ID | `_id` (auto) | `@Id private String id` |
| Campo personalizado | `name: String` | `private String name` (o `@Field`) |
| Indice | `email: { index: true }` | `@Indexed` |
| Indice unico | `email: { unique: true }` | `@Indexed(unique = true)` |
| Indice compuesto | `schema.index({ a: 1, b: 1 })` | `@CompoundIndex` en la clase |
| Timestamps | `{ timestamps: true }` | `@CreatedDate` + `@LastModifiedDate` |
| Tipo de dato | SchemaTypes | Tipos Java (String, int, Date, etc.) |

## Resumen

Los modelos en Spring Boot son clases Java con anotaciones. A diferencia de Mongoose donde el schema es un objeto JSON, aqui cada campo es una propiedad de clase con su tipo Java. Spring Data MongoDB se encarga de la serializacion/deserializacion automatica entre objetos Java y documentos BSON de MongoDB.
