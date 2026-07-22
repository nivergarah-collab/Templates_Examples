# Estructura tipica de un proyecto Spring Boot

## Indice
1. [Estructura de carpetas](#1-estructura-de-carpetas)
2. [pom.xml — El package.json de Java](#2-pomxml)
3. [application.properties — El .env](#3-applicationproperties)
4. [El entry point](#4-el-entry-point)
5. [Ciclo de vida de una peticion](#5-ciclo-de-vida-de-una-peticion)
6. [Bloques tipicos de codigo](#6-bloques-tipicos-de-codigo)

---

## 1. Estructura de carpetas

```
src/
├── main/
│   ├── java/com/template/project/    # Codigo fuente Java
│   │   ├── TemplateApplication.java  # Entry point (@SpringBootApplication)
│   │   ├── config/                   # Configuraciones (@Configuration)
│   │   ├── controller/               # REST endpoints (@RestController)
│   │   ├── service/                  # Logica de negocio (@Service)
│   │   ├── repository/               # Acceso a BD (@Repository)
│   │   ├── model/                    # Entidades (@Entity para JPA/Oracle)
│   │   ├── dto/                      # Objetos de transferencia (POJOs)
│   │   ├── security/                 # Filtros y config de seguridad
│   │   └── websocket/               # Handlers STOMP
│   └── resources/
│       ├── application.properties    # Configuracion de la app
│       ├── application-dev.properties # Perfil desarrollo (opcional)
│       └── application-prod.properties # Perfil produccion (opcional)
└── test/java/com/template/project/   # Tests unitarios e integracion
```

### Capas y responsabilidades

```
┌──────────────────────────────────────────────────────────┐
│                   Controller (@RestController)            │
│  Recibe request HTTP, valida params, delega a Service    │
│  Equivalente: Router + Controller de Express             │
└─────────────────────────┬────────────────────────────────┘
                          │
                          ▼
┌──────────────────────────────────────────────────────────┐
│                   Service (@Service)                      │
│  Logica de negocio, validaciones, orquestacion            │
│  Equivalente: Service/Repository de Express              │
└─────────────────────────┬────────────────────────────────┘
                          │
                          ▼
┌──────────────────────────────────────────────────────────┐
│                   Repository (@Repository)                │
│  Acceso a Oracle via JPA (Spring Data: JpaRepository)     │
│  Equivalente: DAO (MongoDAO + Manager) de Express        │
└─────────────────────────┬────────────────────────────────┘
                          │
                          ▼
┌──────────────────────────────────────────────────────────┐
│                   Model (@Entity)                         │
│  Entidad que mapea a la tabla Oracle (JPA)                │
│  Equivalente: Mongoose Schema                             │
└──────────────────────────────────────────────────────────┘
```

---

## 2. pom.xml

`pom.xml` es el equivalente a `package.json`. Define:

| Elemento               | package.json (JS)        | pom.xml (Java)                          |
|------------------------|--------------------------|-----------------------------------------|
| Nombre del proyecto    | `name`                   | `<artifactId>`                          |
| Version                | `version`                | `<version>`                             |
| Descripcion            | `description`            | `<description>`                         |
| Dependencias           | `dependencies`           | `<dependencies>`                        |
| Scripts                | `scripts`                | `<build><plugins>` (Maven plugins)      |
| Version de Node/Java   | `engines`                | `<properties><java.version>`            |

### Estructura basica

```xml
<project>
    <modelVersion>4.0.0</modelVersion>

    <!-- Parent: hereda config de Spring Boot -->
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.2.0</version>
    </parent>

    <!-- Identificacion del proyecto -->
    <groupId>com.template</groupId>
    <artifactId>project</artifactId>
    <version>1.0.0</version>

    <dependencies>
        <!-- Cada dependency es como npm install X -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
            <!-- No pongo version porque la hereda del parent -->
        </dependency>
    </dependencies>
</project>
```

---

## 3. application.properties

Equivalente a `.env`. Spring Boot lo lee automaticamente.

```properties
# Propiedades clave de este proyecto
server.port=8080                    # PORT en Express

# Oracle (reemplaza MONGODB_URI de Express)
spring.datasource.url=jdbc:oracle:thin:@localhost:1521:XE
spring.datasource.username=template_user
spring.datasource.password=tu_password
spring.datasource.driver-class-name=oracle.jdbc.OracleDriver

# JPA / Hibernate
spring.jpa.hibernate.ddl-auto=update   # Crea/actualiza tablas automaticamente
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.OracleDialect

jwt.secret=mi_secreto              # JWT_SECRET
jwt.expiration=86400000            # expiracion en ms (24h)
```

### Perfiles (como NODE_ENV)

```bash
# En Express: NODE_ENV=production node app.js
# En Spring:
mvn spring-boot:run -Dspring-boot.run.profiles=production
# Lee: application.properties + application-production.properties
```

---

## 4. El entry point

```java
// Equivalente a: app.js de Express

package com.template.project;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication  // <-- esta anotacion hace TODO
public class TemplateApplication {

    public static void main(String[] args) {
        // Esto inicia:
        // 1. Servidor embebido Tomcat
        // 2. Escanea @Component, @Service, @Repository, @Controller
        // 3. Configura JPA/Oracle, Security, etc.
        // 4. Escucha en puerto 8080
        SpringApplication.run(TemplateApplication.class, args);
    }
}
```

---

## 5. Ciclo de vida de una peticion

```
1. Browser/Cliente hace GET http://localhost:8080/api/courses?page=0
                  │
2. Tomcat (servidor embebido) recibe el request HTTP
                  │
3. Spring Security FilterChain:
   ├── JwtAuthFilter: extrae token, verifica, setea autenticacion
   ├── CORS filter: permite origenes externos
   └── ...
                  │
4. DispatcherServlet: busca el @RestController que maneja /api/products
                  │
5. CourseController.getCourses(@RequestParam page) se ejecuta
                   │
6. Controller llama a CourseService.getAllCourses(page, size)
                   │
7. Service llama a CourseRepository.findAll(Pageable)
                   │
8. Repository ejecuta query SQL en Oracle via JPA/Hibernate
                  │
9. Resultado "sube" de vuelta:
   Repository → Service (transforma a DTO) → Controller (arma ResponseEntity)
                  │
10. Spring serializa a JSON y responde al cliente
```

---

## 6. Bloques tipicos de codigo

### Controller basico

```java
@RestController             // Esta clase es un controlador REST
@RequestMapping("/api/courses")  // Todas las rutas empiezan con /api/courses
public class CourseController {

    private final CourseService courseService;  // Inyeccion por constructor

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    @GetMapping              // GET /api/courses?page=0&size=10
    public ResponseEntity<Page<CourseDTO>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String search) {
        // @RequestParam = req.query.page
        var result = courseService.getAllCourses(page, size, search);
        return ResponseEntity.ok(result);  // res.json(result)
    }

    @GetMapping("/{id}")     // GET /api/courses/1
    public ResponseEntity<CourseDTO> getById(@PathVariable Long id) {
        // @PathVariable = req.params.id
        var course = courseService.getCourseById(id);
        return ResponseEntity.ok(course);
    }

    @PostMapping             // POST /api/courses
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<CourseDTO> create(@RequestBody CourseDTO dto) {
        // @RequestBody = req.body
        var created = courseService.createCourse(dto);
        return ResponseEntity.ok(created);  // res.status(200).json(...)
    }
}
```

### Service tipico

```java
@Service
public class CourseService {

    private final CourseRepository repository;  // Inyeccion por constructor

    public CourseService(CourseRepository repository) {
        this.repository = repository;
    }

    public Page<CourseDTO> getAllCourses(int page, int size, String search) {
        Pageable pageable = PageRequest.of(page, size);  // JPA usa base 0
        Page<Course> courses;
        if (search != null && !search.isEmpty()) {
            courses = repository.findByNameContainingIgnoreCase(search, pageable);
        } else {
            courses = repository.findAll(pageable);
        }
        return courses.map(CourseDTO::new);  // .map(c => new CourseDTO(c))
    }

    public CourseDTO getCourseById(Long id) {
        Course course = repository.findById(id)
            .orElseThrow(() -> new RuntimeException("Curso no encontrado"));
        return new CourseDTO(course);
    }

    public CourseDTO createCourse(CourseDTO dto) {
        // Validar required (equivalente a if (!name) throw...)
        if (dto.getName() == null || dto.getName().isBlank()) {
            throw new RuntimeException("El nombre es obligatorio");
        }
        Course course = new Course();
        course.setName(dto.getName());
        course.setCode(dto.getCode());
        course.setCredits(dto.getCredits() != null ? dto.getCredits() : 0);
        course = repository.save(course);
        return new CourseDTO(course);
    }
}
```

### Repository (el mas simple)

```java
@Repository  // Spring crea automaticamente la implementacion
public interface CourseRepository extends JpaRepository<Course, Long> {
    // Metodos derivados: Spring genera el query segun el nombre
    Page<Course> findByNameContainingIgnoreCase(String name, Pageable pageable);
    List<Course> findByActiveTrue();

    // No necesitas implementar findById, findAll, save, delete.
    // JpaRepository ya los tiene.
}
```

### DTO tipico

```java
// POJO simple (Plain Old Java Object) — solo datos, sin logica
public class CourseDTO {
    private Long id;
    private String name;
    private String code;
    private Integer credits;
    private Boolean active;

    // Constructor desde entidad
    public CourseDTO(Course course) {
        this.id = course.getId();
        this.name = course.getName();
        this.code = course.getCode();
        this.credits = course.getCredits();
        this.active = course.getActive();
    }

    // Constructor vacio (para deserializar JSON → DTO)
    public CourseDTO() {}

    // Getters y Setters (necesarios para que Spring serialice a JSON)
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    // ... resto de getters/setters
}
```

### Por que getters y setters?

En JS, `res.json({ id: user.id })` funciona porque JS accede directamente a las propiedades del objeto. En Java, Spring usa getters para serializar (`user.getId()`) y setters para deserializar (`user.setName(...)`). Es un requisito del framework.

### Comparacion: MongoDB vs JPA anotaciones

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
| `extends MongoRepository<T, String>` | `extends JpaRepository<T, Long>` | Repositorio base                        |
