# Guia de Servicios en Spring Boot

## Introduccion

Los servicios en Spring Boot encapsulan la logica de negocio. Son el equivalente a las clases Service/Repository del template Express, pero con la ventaja de que Spring gestiona automaticamente su creacion e inyeccion.

## @Service

`@Service` es una anotacion que marca una clase como un servicio de negocio. Spring la escanea durante el inicio de la aplicacion, crea una instancia (singleton por defecto) y la registra en el contenedor IoC.

**Express:**
```js
class UserService {
    constructor(userDAO) {
        this.userDAO = userDAO;
    }
}
const userService = new UserService(userDAO);
```

**Spring Boot:**
```java
@Service
public class UserService {
    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }
}
```

## Inyeccion de dependencias (Constructor Injection)

En Express, instancias manualmente las dependencias:
```js
const userDAO = new MongoDAO(userModel);
const userService = new UserService(userDAO);
```

En Spring Boot, declaras las dependencias en el constructor y Spring las inyecta automaticamente. Esto se llama **Inversion de Control (IoC)**:

```java
@Service
public class ProductService {
    private final ProductRepository productRepository;
    private final MongoTemplate mongoTemplate;

    // Spring inyecta automaticamente las instancias
    public ProductService(ProductRepository productRepository,
                         MongoTemplate mongoTemplate) {
        this.productRepository = productRepository;
        this.mongoTemplate = mongoTemplate;
    }
}
```

Ventajas:
- No necesitas `new` — Spring crea las instancias
- Las dependencias son explicitas (el constructor las muestra)
- Facil de testear (inyectas mocks en los tests)

## @Transactional

En Express, las transacciones se manejaban manualmente con sesiones de MongoDB.

En Spring Boot, `@Transactional` maneja automaticamente el inicio, commit y rollback de transacciones:

```java
@Service
public class PaymentService {
    @Transactional
    public void processPayment(String userId, double amount) {
        // Si algo falla, todo se revierte automaticamente
        userService.deductBalance(userId, amount);
        paymentRepository.save(payment);
    }
}
```

## Comparacion directa

| Concepto | Express | Spring Boot |
|----------|---------|-------------|
| Declaracion | `class Service {}` | `@Service public class Service {}` |
| Instanciacion | `new Service(dep)` | Automatica (constructor injection) |
| Dependencias | Pasar manualmente | Spring inyecta |
| Singleton | Implementar manualmente | Por defecto |
| Transacciones | MongoDB sessions | `@Transactional` |

## Resumen

Los servicios en Spring Boot son mas declarativos que en Express. El framework se encarga de la creacion de objetos, la inyeccion de dependencias y el manejo de transacciones. Tu solo te preocupas por la logica de negocio.
