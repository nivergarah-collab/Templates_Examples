/*
  EnrollmentService.java
  ---
  Servicio de logica de negocio para inscripciones.
  - getEnrollmentsByUser: lista inscripciones de un usuario
  - getEnrollmentsByCourse: lista inscripciones de un curso
  - createEnrollment: inscribe un usuario en un curso
  - deleteEnrollment: elimina inscripcion
*/

package com.template.project.service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import com.template.project.dto.EnrollmentDTO;
import com.template.project.model.Course;
import com.template.project.model.Enrollment;
import com.template.project.model.User;
import com.template.project.repository.CourseRepository;
import com.template.project.repository.EnrollmentRepository;
import com.template.project.repository.UserRepository;

@Service
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;

    public EnrollmentService(EnrollmentRepository enrollmentRepository,
                             UserRepository userRepository,
                             CourseRepository courseRepository) {
        this.enrollmentRepository = enrollmentRepository;
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
    }

    public List<EnrollmentDTO> getEnrollmentsByUser(Long userId) {
        return enrollmentRepository.findByUserId(userId)
                .stream()
                .map(EnrollmentDTO::new)
                .toList();
    }

    public Page<EnrollmentDTO> getEnrollmentsByUserPaginated(Long userId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return enrollmentRepository.findByUserId(userId, pageable)
                .map(EnrollmentDTO::new);
    }

    public List<EnrollmentDTO> getEnrollmentsByCourse(Long courseId) {
        return enrollmentRepository.findByCourseId(courseId)
                .stream()
                .map(EnrollmentDTO::new)
                .toList();
    }

    public EnrollmentDTO createEnrollment(Long userId, Long courseId) {
        if (enrollmentRepository.existsByUserIdAndCourseId(userId, courseId)) {
            throw new IllegalArgumentException("Ya estas inscrito en este curso");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("Curso no encontrado"));

        Enrollment enrollment = new Enrollment(user, course);
        Enrollment saved = enrollmentRepository.save(enrollment);
        return new EnrollmentDTO(saved);
    }

    public void deleteEnrollment(Long id) {
        if (!enrollmentRepository.existsById(id)) {
            throw new IllegalArgumentException("Inscripcion no encontrada");
        }
        enrollmentRepository.deleteById(id);
    }
}
