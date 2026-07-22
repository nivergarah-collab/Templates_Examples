/*
  CourseRepository.java
  ---
  Repositorio Spring Data JPA para la entidad Course.
  Proporciona metodos CRUD y consultas paginadas con busqueda
  por nombre.
*/

package com.template.project.repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.template.project.model.Course;

@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {

    Page<Course> findByNameContainingIgnoreCase(String name, Pageable pageable);

    List<Course> findByActiveTrue();
}
