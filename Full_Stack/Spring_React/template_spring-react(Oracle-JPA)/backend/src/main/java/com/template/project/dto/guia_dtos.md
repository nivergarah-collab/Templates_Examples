# Guia de DTOs (Data Transfer Objects)

## Introduccion

Los DTOs son objetos que transportan datos entre capas de la aplicacion. Su proposito principal es separar la representacion interna de los datos (la entidad/modelo) de la representacion externa (lo que se envia al cliente).

## ¿Por que usar DTOs?

### 1. Seguridad

La entidad `User` contiene la contrasena hasheada. Si envias la entidad directamente al cliente, expones datos sensibles:

```java
// PELIGRO: expone la password
@GetMapping("/me")
public User getMe() {
    return user; // Incluye user.password!
}
```

Con un DTO, solo expones los campos necesarios:

```java
@GetMapping("/me")
public UserDTO getMe() {
    return new UserDTO(user); // Solo nombre, email, role, etc.
}
```

### 2. Desacoplamiento

Si cambias la estructura de la entidad (ej: renombras `firstName` a `givenName`), solo afecta al DTO, no a los clientes de la API.

### 3. Transformacion de datos

Puedes calcular campos derivados en el DTO:

```java
public class UserDTO {
    private String fullName; // Calculado: firstName + " " + lastName

    public UserDTO(User user) {
        this.fullName = user.getFirstName() + " " + user.getLastName();
    }
}
```

## Comparacion con Express

En Express, los DTOs se creaban manualmente en los controladores:

```js
// Express - DTO inline en el controlador
router.get("/users/:id", async (req, res) => {
    const user = await User.findById(req.params.id);
    res.json({
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: `${user.firstName} ${user.lastName}`,
        email: user.email,
        role: user.role
    });
});
```

En Spring Boot, encapsulamos esto en una clase separada:

```java
// Spring Boot - DTO como clase separada
@GetMapping("/users/{id}")
public UserDTO getUser(@PathVariable Long id) {
    User user = userService.findById(id);
    return new UserDTO(user);
}
```

## DTOs del dominio escolar

### UserDTO
```java
public class UserDTO {
    private String id;        // Long convertido a String
    private String firstName;
    private String lastName;
    private String fullName;  // Calculado
    private String email;
    private int age;
    private String role;
    // Constructor que recibe User
}
```

### CourseDTO
```java
public class CourseDTO {
    private Long id;
    private String name;
    private String code;
    private String description;
    private Integer credits;
    private Boolean active;
    // Constructor que recibe Course
}
```

### EnrollmentDTO
```java
public class EnrollmentDTO {
    private Long id;
    private Long userId;
    private String userName;     // Nombre completo del usuario
    private Long courseId;
    private String courseName;   // Nombre del curso
    private LocalDateTime enrollmentDate;
    private String status;
    // Constructor que recibe Enrollment
}
```

## Resumen

| Aspecto | Sin DTO | Con DTO |
|---------|---------|---------|
| Datos expuestos | Todos los campos | Solo los necesarios |
| Seguridad | Password incluida | Password excluida |
| Acoplamiento | Cliente depende de la DB | Cliente depende del contrato DTO |
| Transformaciones | En el controlador | En el constructor del DTO |
| Mantenibilidad | Cambios en DB afectan API | Cambios aislados en DTO |
