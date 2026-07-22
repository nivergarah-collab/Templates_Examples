/*
  EnrollmentRepository.java
  ---
  Repositorio Spring Data JPA para la entidad Enrollment.
  Proporciona metodos CRUD y consultas para listar inscripciones
  por usuario o curso.
*/

package com.template.project.repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.template.project.model.Enrollment;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {

    List<Enrollment> findByUserId(Long userId);

    List<Enrollment> findByCourseId(Long courseId);

    Page<Enrollment> findByUserId(Long userId, Pageable pageable);

    boolean existsByUserIdAndCourseId(Long userId, Long courseId);
}
