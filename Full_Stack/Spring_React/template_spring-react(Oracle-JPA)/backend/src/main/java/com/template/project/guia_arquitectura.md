# Guia de Arquitectura del Backend Spring Boot

## Introduccion

Este documento explica la arquitectura por capas del backend Spring Boot y la compara con la del template Express original. Si vienes de Node.js/Express, encontraras que Spring Boot sigue los mismos principios pero con una estructura mas formal y definida por el framework.

## Arquitectura por Capas

### Spring Boot (Java)

```
Cliente HTTP
    |
    v
[Controller] --> [Service] --> [Repository] --> [Oracle]
    @RestController    @Service       @Repository      @Entity (JPA)
```

### Express (Node.js)

```
Cliente HTTP
    |
    v
[Router] --> [Controller] --> [Service/Repository] --> [DAO] --> [Mongoose Model]
    app.get()     function       class Service         MongoDAO     Schema
```

## Explicacion de cada capa

### 1. Controller (Equivalente a Router + Controller de Express)

En Express, defines rutas con `router.get("/api/courses", controller.getAll)` y el controller recibe `req, res, next`.

En Spring Boot, usamos `@RestController` que combina `@Controller` + `@ResponseBody`. Cada metodo se mapea con anotaciones:

- `@GetMapping` -> `router.get()`
- `@PostMapping` -> `router.post()`
- `@RequestMapping` -> `app.use("/ruta", router)`

En lugar de recibir `req/res`, Spring inyecta automaticamente los parametros con anotaciones como `@RequestBody`, `@PathVariable`, `@RequestParam`. El return del metodo se convierte automaticamente a JSON (gracias a Jackson).

### 2. Service (Equivalente a Service de Express)

En Express, los servicios son clases que se instancian manualmente: `const userService = new UserService(userDAO)`.

En Spring Boot, usamos `@Service`. Spring escanea el classpath, crea una unica instancia (singleton) y la inyecta donde sea necesaria. Esto se llama **Inversion de Control (IoC)**.

La inyeccion se hace por constructor:

```java
public class UserService {
    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }
}
```

No necesitas `new` -- Spring lo hace por ti.

### 3. Repository (Equivalente a MongoDAO de Express)

En Express, tenias un `MongoDAO` generico que recibia un modelo de Mongoose y proporcionaba metodos CRUD.

En Spring Boot, extendemos `JpaRepository<T, ID>` y obtenemos automaticamente:
- `save()` -> `INSERT` / `UPDATE`
- `findById()` -> `SELECT por PK`
- `findAll()` -> `SELECT *`
- `deleteById()` -> `DELETE por PK`

Ademas, Spring Data genera implementaciones basadas en el nombre del metodo:
- `findByEmail(String email)` -> genera `SELECT ... WHERE email = ?`
- `existsByEmail(String email)` -> genera `SELECT COUNT ... WHERE email = ?`

No necesitas escribir SQL ni JPQL para operaciones simples.

### 4. Model (Equivalente a Mongoose Schema de Express)

En Express: `const userSchema = new mongoose.Schema({...})` y `const User = mongoose.model("User", userSchema)`.

En Spring Boot: `@Entity` + `@Table(name = "USERS")` + campos con `@Column`, `@Id`, `@GeneratedValue`.

Las diferencias clave:
- Express: schema-based (defines el esquema en JS)
- Spring Boot: annotation-based (usas anotaciones Java sobre la clase)
- JPA mapea a tablas relacionales, no a documentos
- Los IDs ahora son Long generados por secuencias Oracle

### 5. Oracle (antes MongoDB)

Ambos templates usaban MongoDB. Ahora se usa Oracle con JPA/Hibernate:

- Express: `mongoose.connect(MONGO_URI)`
- Spring Boot (antes): `spring.data.mongodb.uri=mongodb://...`
- Spring Boot (ahora): `spring.datasource.url=jdbc:oracle:thin:@localhost:1521:XE`

## Flujo completo de una peticion

1. El cliente hace una peticion HTTP
2. Spring Security verifica el token JWT (si aplica)
3. El `DispatcherServlet` enruta la peticion al controlador adecuado
4. El controlador recibe los datos del request y llama al servicio
5. El servicio ejecuta la logica de negocio y llama al repositorio
6. El repositorio (JPA) interactua con Oracle via Hibernate
7. La respuesta viaja de vuelta: repositorio -> servicio -> controlador -> cliente

## Anotaciones Clave

| Anotacion | Equivalente Express | Proposito |
|-----------|-------------------|-----------|
| `@RestController` | `router` + `res.json()` | Define un controlador REST |
| `@Service` | `class Service` | Marca una clase como servicio |
| `@Repository` | `MongoDAO` | Marca una clase como repositorio |
| `@Entity` | `mongoose.Schema` | Define una tabla JPA |
| `@Configuration` | `config.js` | Define beans de configuracion |
| `@Bean` | funcion exportada | Declara un objeto gestionado por Spring |

## Resumen

Spring Boot es mas verboso que Express porque usa Java (tipado estatico) en lugar de JavaScript (tipado dinamico). Sin embargo, el framework maneja automaticamente:
- Inyeccion de dependencias
- Ciclo de vida de objetos
- Transacciones
- Serializacion JSON
- Validacion

Lo que en Express haces manualmente (instanciar clases, llamar metodos, manejar errores), Spring Boot lo hace por ti mediante anotaciones y el contenedor IoC.
