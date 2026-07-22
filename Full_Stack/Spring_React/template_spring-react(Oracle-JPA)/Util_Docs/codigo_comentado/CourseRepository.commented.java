// ============================================================================
// CourseRepository.java — VERSION COMENTADA (para estudio)
// ============================================================================
// Archivo real: backend/src/main/java/com/template/project/repository/CourseRepository.java
//
// Proposito:
//   Entender como funciona un repositorio JPA y como se diferencia de
//   MongoRepository.
//
// Diferencia fundamental:
//   MongoRepository<Product, String> → JpaRepository<Course, Long>
//   - El primer parametro es la entidad (Product → Course)
//   - El segundo es el tipo del ID (String → Long)
// ============================================================================

package com.template.project.repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.template.project.model.Course;

// ---
// @Repository
//   Marca la interfaz como un "repositorio" de Spring.
//   Spring crea automaticamente una implementacion de esta interfaz
//   en tiempo de ejecucion. No necesitas escribir codigo.
//
// Equivalente Express:
//   const courseManager = new CourseManager();
//   // Pero en Express escribes cada metodo a mano:
//   class CourseManager {
//     async getAll(filter) { return model.find(filter); }
//     async getById(id) { return model.findById(id); }
//     async create(data) { return model.create(data); }
//   }
//
// Diferencia:
//   En Express: escribes cada metodo CRUD manualmente.
//   En Spring:   solo declaras la interfaz, Spring implementa todo.
// ---
@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {

    // ========================================================================
    // Metodo derivado: findByNameContainingIgnoreCase
    // ========================================================================
    // Spring Data JPA analiza el nombre del metodo y genera el SQL
    // automaticamente. No necesitas escribir la implementacion.
    //
    // El nombre se descompone asi:
    //   findByName  → SELECT * FROM courses WHERE name = ?
    //   Containing  → usa LIKE %?% (busqueda parcial)
    //   IgnoreCase  → ignora mayusculas/minusculas (LOWER())
    //
    // SQL generado:
    //   SELECT * FROM COURSES WHERE LOWER(NAME) LIKE LOWER(CONCAT('%', ?, '%'))
    //
    // Equivalente MongoDB:
    //   @Query("{ 'name': { $regex: ?0, $options: 'i' } }")
    //   Page<Course> findByName(String name, Pageable pageable);
    //
    // Pageable: Spring inyecta automaticamente la paginacion
    // (limit, offset, sort) en la query SQL.
    // ---
    Page<Course> findByNameContainingIgnoreCase(String name, Pageable pageable);

    // ========================================================================
    // Metodo derivado: findByActiveTrue
    // ========================================================================
    // findByActiveTrue → SELECT * FROM COURSES WHERE ACTIVE = 1
    // Equivalente MongoDB: { active: true }
    //
    // Devuelve List<Course>, no Page, porque no usamos paginacion aqui.
    // ---
    List<Course> findByActiveTrue();
}
// ============================================================================
// RESUMEN
// ============================================================================
// 1. JpaRepository<Course, Long> reemplaza MongoRepository<Product, String>
// 2. Spring implementa findAll(), findById(), save(), deleteById() automaticamente
// 3. Los metodos derivados (findByNameContaining...) generan SQL automatico
// 4. Pageable inyecta paginacion (LIMIT/OFFSET en SQL)
// 5. No necesitas escribir implementaciones concretas
// ============================================================================
