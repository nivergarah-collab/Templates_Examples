# Guia de Controladores en Spring Boot

## Introduccion

Los controladores en Spring Boot son el equivalente a los routers + controladores de Express. Mientras que en Express escribias funciones que reciben `req` y `res`, en Spring Boot usamos metodos anotados que reciben parametros inyectados y retornan objetos que se convierten automaticamente a JSON.

## @RestController

`@RestController` es una combinacion de `@Controller` + `@ResponseBody`. Le dice a Spring que esta clase maneja peticiones HTTP y que los valores retornados por sus metodos deben serializarse automaticamente a JSON (o XML).

**Express:**
```js
const router = express.Router();
router.get("/courses", (req, res) => {
    res.json(courses);
});
```

**Spring Boot:**
```java
@RestController
@RequestMapping("/api/courses")
public class CourseController {
    @GetMapping
    public List<CourseDTO> getAll() {
        return courses;
    }
}
```

## Anotaciones de mapeo

| Spring Boot | Express | Proposito |
|-------------|---------|-----------|
| `@GetMapping` | `router.get()` | Maneja peticiones GET |
| `@PostMapping` | `router.post()` | Maneja peticiones POST |
| `@PutMapping` | `router.put()` | Maneja peticiones PUT |
| `@DeleteMapping` | `router.delete()` | Maneja peticiones DELETE |
| `@RequestMapping` | `app.use("/ruta", router)` | Prefijo de ruta base |

## Parametros de metodos

### @RequestBody (Equivalente a req.body)

```java
@PostMapping
public CourseDTO create(@RequestBody CourseDTO data) {
    // data contiene el JSON del body
}
```

En Express hariamos: `const data = req.body`.

### @PathVariable (Equivalente a req.params)

```java
@GetMapping("/{id}")
public CourseDTO getById(@PathVariable Long id) {
    // id viene de la URL: /api/courses/123
}
```

En Express hariamos: `const { id } = req.params`.

### @RequestParam (Equivalente a req.query)

```java
@GetMapping
public Page<CourseDTO> getAll(@RequestParam(defaultValue = "0") int page) {
    // page viene de la URL: /api/courses?page=0
}
```

En Express hariamos: `const { page } = req.query`.

## ResponseEntity

Permite controlar el status code, headers y body de la respuesta:

```java
@GetMapping("/{id}")
public ResponseEntity<CourseDTO> getById(@PathVariable Long id) {
    CourseDTO course = service.getById(id);
    return ResponseEntity.ok(course); // 200 OK
    // return ResponseEntity.status(404).body(null);
}
```

En Express hariamos: `res.status(200).json(course)`.

## @PreAuthorize

Control de acceso basado en roles a nivel de metodo:

```java
@PostMapping
@PreAuthorize("hasRole('ADMIN')")
public CourseDTO create(@RequestBody CourseDTO data) {
    return service.create(data);
}
```

Equivalente al middleware de autenticacion en Express:
```js
router.post("/courses", authMiddleware.isAdmin, controller.create);
```

## Resumen

- En Express, tienes control total sobre `req` y `res`
- En Spring Boot, declaras lo que necesitas y el framework lo inyecta
- Spring Boot convierte automaticamente objetos a JSON
- Las anotaciones hacen el codigo mas declarativo y menos propenso a errores
- `@PreAuthorize` reemplaza a los middlewares de autorizacion manual
