// ============================================================================
// CourseService.java — VERSION COMENTADA (para estudio)
// ============================================================================
// Archivo real: backend/src/main/java/com/template/project/service/CourseService.java
//
// Proposito:
//   Entender la logica de negocio de cursos usando JPA.
//   Comparar con el service/repository de Express.
// ============================================================================

package com.template.project.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import com.template.project.dto.CourseDTO;
import com.template.project.model.Course;
import com.template.project.repository.CourseRepository;

// ---
// @Service
// Marca la clase como un servicio de Spring.
// Spring crea una instancia unica (singleton) y la inyecta donde se necesite.
//
// Equivalente Express:
//   class CourseService { ... }
//   export const courseService = new CourseService();
//
// Diferencia: en Express haces "new" manualmente.
// En Spring, con @Service, Spring lo instancia por ti.
// ---
@Service
public class CourseService {

    // ---
    // Inyeccion por constructor (reemplaza @Autowired)
    //
    // En Express:
    //   const courseRepository = require("../repositories/courseRepository");
    //   // usas courseRepository directamente
    //
    // En Spring: declaras el campo como final y Spring lo inyecta
    // via el constructor. Es la forma recomendada (mas segura y testeable).
    //
    // Nota: en los otros archivos comentados vemos @Autowired en campos.
    // La inyeccion por constructor es equivalente pero mas moderna.
    // ---
    private final CourseRepository courseRepository;

    public CourseService(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    // ========================================================================
    // getAllCourses(int page, int size, String search)
    // ========================================================================
    // Obtiene cursos paginados con busqueda opcional por nombre.
    //
    // Equivalente Express:
    //   async getAllCourses(params) {
    //     const { page, limit, search } = params;
    //     const filter = {};
    //     if (search) filter.name = { $regex: search, $options: "i" };
    //     return courseManager.model.paginate(filter, { page, limit });
    //   }
    //
    // Diferencia clave:
    //   - Express usa base 1 (page = 1 es la primera pagina)
    //   - JPA usa base 0 (page = 0 es la primera pagina)
    // ---
    public Page<CourseDTO> getAllCourses(int page, int size, String search) {
        // ---
        // PageRequest.of(page, size)
        // Crea un objeto Pageable con el numero de pagina y tamanio.
        //
        // Nota: en Express usabas page - 1 porque Mongoose usa base 1.
        // En JPA no restamos: el frontend debe enviar pagina base 0.
        // Si el frontend envia base 1, aqui haras PageRequest.of(page - 1, size).
        // ---
        Pageable pageable = PageRequest.of(page, size);

        Page<Course> courses;
        if (search != null && !search.isEmpty()) {
            // ---
            // findByNameContainingIgnoreCase(search, pageable)
            // Spring genera: SELECT * FROM COURSES WHERE LOWER(NAME) LIKE LOWER(CONCAT('%', ?, '%'))
            //
            // Equivalente MongoDB: { name: { $regex: search, $options: "i" } }
            // ---
            courses = courseRepository.findByNameContainingIgnoreCase(search, pageable);
        } else {
            // ---
            // findAll(Pageable) es heredado de JpaRepository.
            // Genera: SELECT * FROM COURSES OFFSET ? ROWS FETCH NEXT ? ROWS ONLY
            // ---
            courses = courseRepository.findAll(pageable);
        }

        // ---
        // .map(CourseDTO::new)
        // Convierte cada entidad Course a CourseDTO.
        // Equivalente JS: courses.map(c => new CourseDTO(c))
        //
        // Es IMPORTANTE: nunca devolvemos la entidad directamente al cliente.
        // El DTO controla exactamente que campos se exponen.
        // ---
        return courses.map(CourseDTO::new);
    }

    // ========================================================================
    // getCourseById(Long id)
    // ========================================================================
    // Busca un curso por su ID numerico.
    //
    // Equivalente Express:
    //   async getCourseById(id) {
    //     return courseManager.getOne({ _id: id });
    //   }
    //
    // Diferencia:
    //   - Express: el ID es String (ObjectId)
    //   - JPA: el ID es Long (numero)
    // ---
    public CourseDTO getCourseById(Long id) {
        // ---
        // findById(id) devuelve Optional<Course>.
        // Optional es como: "puede haber un Course o puede que no".
        // Te OBLIGA a manejar el caso "no encontrado".
        //
        // orElseThrow(): si Optional esta vacio, lanza la exception.
        // Equivalente Express: if (!course) throw new Error("...");
        //
        // La diferencia: en JS puedes olvidarte del "if (!course)".
        // En Java, el compilador te OBLIGA a manejar Optional.
        // ---
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Curso no encontrado"));
        return new CourseDTO(course);
    }

    // ========================================================================
    // createCourse(CourseDTO data)
    // ========================================================================
    // Crea un nuevo curso.
    //
    // Equivalente Express:
    //   async createCourse(data) {
    //     if (!data.name) throw new Error("El nombre es obligatorio");
    //     return courseManager.create(data);
    //   }
    // ---
    public CourseDTO createCourse(CourseDTO data) {
        // ---
        // Validacion manual (equivalente a if (!data.name) throw...)
        // En Express: if (!body.name) throw new Error("...");
        // En Java:   if (data.getName() == null || data.getName().isEmpty()) throw...
        //
        // Nota: tambien podrias usar @Valid en el DTO para validacion automatica.
        // ---
        if (data.getName() == null || data.getName().isEmpty()) {
            throw new IllegalArgumentException("El nombre es obligatorio");
        }
        if (data.getCode() == null || data.getCode().isEmpty()) {
            throw new IllegalArgumentException("El codigo es obligatorio");
        }

        // ---
        // Crear entidad Course desde el DTO
        // En Express: courseManager.create(data) recibe el objeto directamente.
        // En JPA: creas una entidad nueva y seteas campos con setters.
        // ---
        Course course = new Course();
        course.setName(data.getName());
        course.setCode(data.getCode());
        course.setDescription(data.getDescription());
        course.setCredits(data.getCredits() != null ? data.getCredits() : 0);
        course.setActive(true);

        // ---
        // repository.save(course)
        // Si course no tiene ID → INSERT en Oracle
        // Si course tiene ID → UPDATE en Oracle
        //
        // El ID se asigna automaticamente por la secuencia Oracle
        // (COURSE_SEQ.NEXTVAL) al hacer el INSERT.
        //
        // Equivalente Express: courseManager.create(data)
        // ---
        Course saved = courseRepository.save(course);
        return new CourseDTO(saved);
    }

    // ========================================================================
    // updateCourse(Long id, CourseDTO data)
    // ========================================================================
    // Actualiza un curso existente (solo campos presentes).
    //
    // Equivalente Express:
    //   async updateCourse(id, data) {
    //     const course = await courseManager.getOne({ _id: id });
    //     if (!course) throw new Error("...");
    //     Object.assign(course, data);
    //     return course.save();
    //   }
    // ---
    public CourseDTO updateCourse(Long id, CourseDTO data) {
        // Buscar curso existente
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Curso no encontrado"));

        // ---
        // Actualizar solo campos que vienen en el DTO
        // Si el campo es null, significa que el cliente no lo envio →
        // no lo sobrescribimos.
        //
        // En Express hariamos: Object.assign(course, data)
        // En JPA: tenemos que setear campo por campo
        // ---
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

        // Guardar cambios (UPDATE en Oracle)
        Course updated = courseRepository.save(course);
        return new CourseDTO(updated);
    }

    // ========================================================================
    // deleteCourse(Long id)
    // ========================================================================
    // Elimina un curso por ID.
    //
    // Equivalente Express:
    //   async deleteCourse(id) {
    //     return courseManager.delete({ _id: id });
    //   }
    // ---
    public void deleteCourse(Long id) {
        // Verificar que existe antes de eliminar
        // existsById es heredado de JpaRepository
        if (!courseRepository.existsById(id)) {
            throw new IllegalArgumentException("Curso no encontrado");
        }
        // deleteById es heredado de JpaRepository
        courseRepository.deleteById(id);
    }
}
// ============================================================================
// RESUMEN
// ============================================================================
// 1. @Service: Spring instancia la clase automaticamente
// 2. Inyeccion por constructor: forma recomendada (vs @Autowired directo)
// 3. JpaRepository findAll(Pageable) genera OFFSET/FETCH NEXT ROWS
// 4. Optional<Course> + orElseThrow → manejo obligatorio de "no encontrado"
// 5. repository.save() = INSERT (si no tiene ID) o UPDATE (si tiene ID)
// 6. JPA usa base 0 para paginacion (MongoDB usa base 1)
// 7. Nunca devolver la entidad directo al cliente (usar DTO siempre)
// ============================================================================
