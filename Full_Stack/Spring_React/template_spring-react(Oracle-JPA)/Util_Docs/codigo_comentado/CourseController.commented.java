// ============================================================================
// CourseController.java — VERSION COMENTADA (para estudio)
// ============================================================================
// Archivo real: backend/src/main/java/com/template/project/controller/CourseController.java
//
// Proposito:
//   Entender el controlador REST de cursos con JPA/Oracle.
//   Comparar con el router de Express.
// ============================================================================

package com.template.project.controller;

import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.template.project.dto.CourseDTO;
import com.template.project.service.CourseService;

// ---
// @RestController
// Le dice a Spring: "esta clase maneja peticiones HTTP REST".
//
// Equivalente Express:
//   const router = express.Router();
//   module.exports = router;
//
// @RequestMapping("/api/courses")
// Prefijo de ruta para todos los endpoints de esta clase.
//
// Equivalente Express:
//   app.use("/api/courses", courseRouter);
// ---
@RestController
@RequestMapping("/api/courses")
public class CourseController {

    // Inyeccion por constructor (ver explicacion en CourseService.commented.java)
    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    // ========================================================================
    // GET /api/courses
    // ========================================================================
    // Lista paginada de cursos con busqueda opcional.
    //
    // Equivalente Express:
    //   router.get("/", authenticateJWT, courseController.getAll);
    //
    // @RequestParam(defaultValue = "0") int page
    //   Equivalente a: req.query.page || 0
    //   Nota: JPA usa pagina base 0 (no 1 como MongoDB)
    //
    // @RequestParam(defaultValue = "10") int size
    //   Equivalente a: req.query.limit || 10
    //
    // @RequestParam(required = false) String search
    //   Equivalente a: req.query.search (opcional, puede venir o no)
    //
    // ResponseEntity<Page<CourseDTO>>
    //   Spring serializa automaticamente Page a JSON con la estructura:
    //   { content: [...], totalElements: N, totalPages: N, number: 0, ... }
    //
    //   Diferencia MongoDB:
    //     MongoDB:  { docs: [...], totalDocs: N, page: 1, ... }
    //     JPA:      { content: [...], totalElements: N, number: 0, ... }
    // ---
    @GetMapping
    public ResponseEntity<Page<CourseDTO>> getAllCourses(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(courseService.getAllCourses(page, size, search));
    }

    // ========================================================================
    // GET /api/courses/{id}
    // ========================================================================
    // Obtiene un curso por ID.
    //
    // Equivalente Express:
    //   router.get("/:id", authenticateJWT, courseController.getById);
    //
    // @PathVariable Long id
    //   Extrae {id} de la URL y lo convierte a Long automaticamente.
    //
    //   En Express: req.params.id (siempre String)
    //   En Spring:  @PathVariable Long id (Long directamente)
    //
    //   Si la URL es /api/courses/abc, Spring devuelve 400 (TypeMismatch)
    //   porque "abc" no es un Long valido. En Express, req.params.id = "abc".
    // ---
    @GetMapping("/{id}")
    public ResponseEntity<CourseDTO> getCourseById(@PathVariable Long id) {
        return ResponseEntity.ok(courseService.getCourseById(id));
    }

    // ========================================================================
    // POST /api/courses
    // ========================================================================
    // Crea un nuevo curso (solo ADMIN o TEACHER).
    //
    // Equivalente Express:
    //   router.post("/", authenticateJWT, authorize("admin"), courseController.create);
    //
    // @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    //   Control de acceso: solo usuarios con rol ADMIN o TEACHER.
    //
    //   Equivalente Express:
    //     authorize("admin", "teacher") middleware
    //
    // @RequestBody CourseDTO data
    //   Convierte el JSON del body a un objeto CourseDTO.
    //
    //   Equivalente Express: const data = req.body;
    // ---
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<CourseDTO> createCourse(@RequestBody CourseDTO data) {
        return ResponseEntity.ok(courseService.createCourse(data));
    }

    // ========================================================================
    // PUT /api/courses/{id}
    // ========================================================================
    // Actualiza un curso existente (solo ADMIN).
    //
    // @PreAuthorize("hasRole('ADMIN')")
    //   Equivalente Express: authorize("admin")
    //
    // Recibe el ID en la URL y los datos en el body.
    // ---
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CourseDTO> updateCourse(@PathVariable Long id,
                                                   @RequestBody CourseDTO data) {
        return ResponseEntity.ok(courseService.updateCourse(id, data));
    }

    // ========================================================================
    // DELETE /api/courses/{id}
    // ========================================================================
    // Elimina un curso (solo ADMIN).
    //
    // ResponseEntity<Map<String, String>>
    //   Devuelve un JSON simple: { "message": "Curso eliminado exitosamente" }
    //
    // En Express hariamos:
    //   res.json({ status: "success", message: "Curso eliminado" });
    // ---
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> deleteCourse(@PathVariable Long id) {
        courseService.deleteCourse(id);
        return ResponseEntity.ok(Map.of("message", "Curso eliminado exitosamente"));
    }
}
// ============================================================================
// RESUMEN
// ============================================================================
// 1. @RestController + @RequestMapping = router.get/post/put/delete de Express
// 2. @PathVariable Long id → extrae ID numerico (no String como en Express)
// 3. @RequestParam → req.query
// 4. @RequestBody → req.body
// 5. @PreAuthorize → authorize("admin") middleware
// 6. ResponseEntity.ok() → res.json()
// 7. Page<CourseDTO> se serializa automaticamente con { content, totalElements, ... }
// 8. Los IDs son Long, no String — "/api/courses/1" funciona, "/api/courses/abc" da 400
// ============================================================================
