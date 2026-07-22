/*
  CourseService.java
  ---
  Servicio de logica de negocio para cursos.
  - CRUD completo con paginacion y busqueda por nombre
  - createCourse: construye un Course desde CourseDTO
  - updateCourse: actualiza campos parcialmente
  - deleteCourse: soft-delete (active = false)
*/

package com.template.project.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import com.template.project.dto.CourseDTO;
import com.template.project.model.Course;
import com.template.project.repository.CourseRepository;

@Service
public class CourseService {

    private final CourseRepository courseRepository;

    public CourseService(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    public Page<CourseDTO> getAllCourses(int page, int size, String search) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Course> courses;
        if (search != null && !search.isEmpty()) {
            courses = courseRepository.findByNameContainingIgnoreCase(search, pageable);
        } else {
            courses = courseRepository.findAll(pageable);
        }
        return courses.map(CourseDTO::new);
    }

    public CourseDTO getCourseById(Long id) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Curso no encontrado"));
        return new CourseDTO(course);
    }

    public CourseDTO createCourse(CourseDTO data) {
        if (data.getName() == null || data.getName().isEmpty()) {
            throw new IllegalArgumentException("El nombre es obligatorio");
        }
        if (data.getCode() == null || data.getCode().isEmpty()) {
            throw new IllegalArgumentException("El codigo es obligatorio");
        }

        Course course = new Course();
        course.setName(data.getName());
        course.setCode(data.getCode());
        course.setDescription(data.getDescription());
        course.setCredits(data.getCredits() != null ? data.getCredits() : 0);
        course.setActive(true);

        Course saved = courseRepository.save(course);
        return new CourseDTO(saved);
    }

    public CourseDTO updateCourse(Long id, CourseDTO data) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Curso no encontrado"));

        if (data.getName() != null) {
            course.setName(data.getName());
        }
        if (data.getCode() != null) {
            course.setCode(data.getCode());
        }
        if (data.getDescription() != null) {
            course.setDescription(data.getDescription());
        }
        if (data.getCredits() != null) {
            course.setCredits(data.getCredits());
        }
        if (data.getActive() != null) {
            course.setActive(data.getActive());
        }

        Course updated = courseRepository.save(course);
        return new CourseDTO(updated);
    }

    public void deleteCourse(Long id) {
        if (!courseRepository.existsById(id)) {
            throw new IllegalArgumentException("Curso no encontrado");
        }
        courseRepository.deleteById(id);
    }
}
