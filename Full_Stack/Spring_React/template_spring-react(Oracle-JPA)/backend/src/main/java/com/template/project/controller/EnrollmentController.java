/*
  EnrollmentController.java
  ---
  Controlador REST para inscripciones.
  Rutas:
    GET    /api/enrollments/my          - Inscripciones del usuario actual
    GET    /api/enrollments/course/{id} - Inscripciones de un curso (ADMIN/TEACHER)
    POST   /api/enrollments             - Crear inscripcion
    DELETE /api/enrollments/{id}        - Eliminar inscripcion
*/

package com.template.project.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.template.project.dto.EnrollmentDTO;
import com.template.project.model.User;
import com.template.project.service.EnrollmentService;

@RestController
@RequestMapping("/api/enrollments")
public class EnrollmentController {

    private final EnrollmentService enrollmentService;

    public EnrollmentController(EnrollmentService enrollmentService) {
        this.enrollmentService = enrollmentService;
    }

    @GetMapping("/my")
    public ResponseEntity<List<EnrollmentDTO>> getMyEnrollments(Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        return ResponseEntity.ok(enrollmentService.getEnrollmentsByUser(user.getId()));
    }

    @GetMapping("/course/{courseId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<List<EnrollmentDTO>> getEnrollmentsByCourse(@PathVariable Long courseId) {
        return ResponseEntity.ok(enrollmentService.getEnrollmentsByCourse(courseId));
    }

    @PostMapping
    public ResponseEntity<EnrollmentDTO> createEnrollment(@RequestBody Map<String, Long> body,
                                                           Authentication authentication) {
        Long courseId = body.get("courseId");
        if (courseId == null) {
            throw new IllegalArgumentException("El courseId es obligatorio");
        }
        User user = (User) authentication.getPrincipal();
        return ResponseEntity.ok(enrollmentService.createEnrollment(user.getId(), courseId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteEnrollment(@PathVariable Long id,
                                                                 Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        List<EnrollmentDTO> myEnrollments = enrollmentService.getEnrollmentsByUser(user.getId());
        boolean owns = myEnrollments.stream().anyMatch(e -> e.getId().equals(id));
        if (!owns && !user.getRole().equals(User.Role.ADMIN)) {
            throw new IllegalArgumentException("No puedes eliminar una inscripcion que no te pertenece");
        }
        enrollmentService.deleteEnrollment(id);
        return ResponseEntity.ok(Map.of("message", "Inscripcion eliminada exitosamente"));
    }
}
