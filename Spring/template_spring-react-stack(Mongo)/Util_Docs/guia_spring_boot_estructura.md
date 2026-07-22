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
│   │   ├── model/                    # Entidades (@Document para MongoDB)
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
│  Acceso a MongoDB (Spring Data: MongoRepository)          │
│  Equivalente: DAO (MongoDAO + Manager) de Express        │
└─────────────────────────┬────────────────────────────────┘
                          │
                          ▼
┌──────────────────────────────────────────────────────────┐
│                   Model (@Document)                       │
│  Entidad que mapea a la coleccion de MongoDB              │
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
spring.data.mongodb.uri=mongodb://...  # MONGODB_URI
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
        // 3. Configura MongoDB, Security, etc.
        // 4. Escucha en puerto 8080
        SpringApplication.run(TemplateApplication.class, args);
    }
}
```

---

## 5. Ciclo de vida de una peticion

```
1. Browser/Cliente hace GET http://localhost:8080/api/products?page=1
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
5. ProductController.getProducts(@RequestParam page) se ejecuta
                  │
6. Controller llama a ProductService.getAllProducts(page)
                  │
7. Service llama a ProductRepository.findAll(Pageable)
                  │
8. Repository ejecuta query en MongoDB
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
@RequestMapping("/api/products")  // Todas las rutas empiezan con /api/products
public class ProductController {

    @Autowired               // Spring inyecta automaticamente el servicio
    private ProductService productService;

    @GetMapping              // GET /api/products
    public ResponseEntity<?> getAll(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        // @RequestParam = req.query.page
        var result = productService.getAllProducts(page, size);
        return ResponseEntity.ok(result);  // res.json(result)
    }

    @GetMapping("/{id}")     // GET /api/products/123
    public ResponseEntity<?> getById(@PathVariable String id) {
        // @PathVariable = req.params.id
        var product = productService.getProductById(id);
        return ResponseEntity.ok(product);
    }

    @PostMapping             // POST /api/products
    public ResponseEntity<?> create(@RequestBody ProductDTO dto) {
        // @RequestBody = req.body
        var created = productService.createProduct(dto);
        return ResponseEntity.status(201).body(created);  // res.status(201).json(...)
    }
}
```

### Service tipico

```java
@Service
public class ProductService {

    @Autowired
    private ProductRepository repository;

    public Page<ProductDTO> getAllProducts(int page, int size) {
        Pageable pageable = PageRequest.of(page - 1, size);
        Page<Product> products = repository.findAll(pageable);
        return products.map(ProductDTO::new);  // .map(p => new ProductDTO(p))
    }

    public ProductDTO getProductById(String id) {
        Product product = repository.findById(id)
            .orElseThrow(() -> new RuntimeException("Producto no encontrado"));
        return new ProductDTO(product);
    }

    public ProductDTO createProduct(ProductDTO dto) {
        // Validar required (equivalente a if (!title) throw...)
        if (dto.getTitle() == null || dto.getTitle().isBlank()) {
            throw new RuntimeException("El titulo es obligatorio");
        }
        Product product = new Product(dto);
        product = repository.save(product);
        return new ProductDTO(product);
    }
}
```

### Repository (el mas simple)

```java
@Repository  // Spring crea automaticamente la implementacion
public interface ProductRepository extends MongoRepository<Product, String> {
    // Metodos derivados: Spring genera el query segun el nombre
    Page<Product> findByCategory(String category, Pageable pageable);
    Page<Product> findByStatus(boolean status, Pageable pageable);

    // No necesitas implementar findByEmail, findAll, save, delete.
    // MongoRepository ya los tiene.
}
```

### DTO tipico

```java
// POJO simple (Plain Old Java Object) — solo datos, sin logica
public class ProductDTO {
    private String id;
    private String title;
    private double price;
    private int stock;

    // Constructor desde entidad
    public ProductDTO(Product product) {
        this.id = product.getId();
        this.title = product.getTitle();
        this.price = product.getPrice();
        this.stock = product.getStock();
    }

    // Constructor vacio (para deserializar JSON → DTO)
    public ProductDTO() {}

    // Getters y Setters (necesarios para que Spring serialice a JSON)
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    // ... resto de getters/setters
}
```

### Por que getters y setters?

En JS, `res.json({ id: user.id })` funciona porque JS accede directamente a las propiedades del objeto. En Java, Spring usa getters para serializar (`user.getId()`) y setters para deserializar (`user.setName(...)`). Es un requisito del framework.
