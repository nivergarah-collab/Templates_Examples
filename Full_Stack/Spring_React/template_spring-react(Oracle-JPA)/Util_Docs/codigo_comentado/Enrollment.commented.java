// ============================================================================
// Enrollment.java — VERSION COMENTADA (para estudio)
// ============================================================================
// Archivo real: backend/src/main/java/com/template/project/model/Enrollment.java
//
// Proposito:
//   Entender como se define una relacion @ManyToOne en JPA y como se
//   diferencia de @DBRef en MongoDB.
//
// Diferencia fundamental con MongoDB:
//   MongoDB: @DBRef private User user;
//     → Guarda: { user: { $ref: "users", $id: ObjectId("...") } }
//     → NO hay integridad referencial (puede apuntar a un usuario que no existe)
//
//   JPA: @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "USER_ID")
//     → Guarda: USER_ID = 1 (el valor del ID del usuario)
//     → SI hay integridad referencial (FOREIGN KEY en Oracle)
// ============================================================================

package com.template.project.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

// ---
// @Entity + @Table(name = "ENROLLMENTS")
//   Esta entidad mapea a la tabla ENROLLMENTS en Oracle.
//   Cada inscripcion es un registro con un usuario, un curso,
//   una fecha y un estado.
// ---
@Entity
@Table(name = "ENROLLMENTS")
public class Enrollment {

    // ---
    // ID con secuencia Oracle (igual que en Course)
    // @SequenceGenerator(name = "enrollment_seq", sequenceName = "ENROLLMENT_SEQ")
    //   Crea: CREATE SEQUENCE ENROLLMENT_SEQ START WITH 1 INCREMENT BY 1
    // ---
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "enrollment_seq")
    @SequenceGenerator(name = "enrollment_seq", sequenceName = "ENROLLMENT_SEQ", allocationSize = 1)
    private Long id;

    // ========================================================================
    // @ManyToOne + @JoinColumn — la relacion mas comun en JPA
    // ========================================================================
    // @ManyToOne(fetch = FetchType.LAZY)
    //   Indica que MUCHAS inscripciones pueden pertenecer a UN usuario.
    //
    //   fetch = FetchType.LAZY
    //     Carga perezosa: el usuario SOLO se carga desde la BD cuando
    //     accedes a el (ej: enrollment.getUser().getName()).
    //     Si no usas LAZY, Spring carga el usuario SIEMPRE, incluso si
    //     no lo necesitas (EAGER = ansioso, el default para @ManyToOne).
    //
    //   En MongoDB con @DBRef el comportamiento es similar:
    //     - Por defecto LAZY (solo carga la referencia, no el documento)
    //
    // @JoinColumn(name = "USER_ID", nullable = false)
    //   Especifica la columna en ENROLLMENTS que guarda el ID del usuario.
    //
    //   En Oracle: ENROLLMENTS.USER_ID es FOREIGN KEY → USERS.ID
    //
    //   nullable = false: no puedes crear una inscripcion sin usuario
    //
    // Comparacion MongoDB (@DBRef):
    //   @DBRef
    //   private User user;
    //   // Guarda en MongoDB: { user: DBRef("users", ObjectId("...")) }
    //   // NO hay FOREIGN KEY, no hay restriccion de integridad
    // ---
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "USER_ID", nullable = false)
    private User user;

    // ---
    // @ManyToOne a Course: muchas inscripciones → un curso
    // ---
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "COURSE_ID", nullable = false)
    private Course course;

    @Column(name = "ENROLLMENT_DATE")
    private LocalDateTime enrollmentDate = LocalDateTime.now();

    @Column(name = "STATUS")
    private String status = "ACTIVE";  // ACTIVE, DROPPED, COMPLETED

    public Enrollment() {}

    // Constructor con usuario y curso (los dos objetos completos)
    public Enrollment(User user, Course course) {
        this.user = user;
        this.course = course;
    }

    // --- Getters y Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public Course getCourse() { return course; }
    public void setCourse(Course course) { this.course = course; }

    public LocalDateTime getEnrollmentDate() { return enrollmentDate; }
    public void setEnrollmentDate(LocalDateTime enrollmentDate) { this.enrollmentDate = enrollmentDate; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
// ============================================================================
// RESUMEN: @ManyToOne vs @DBRef
// ============================================================================
// 1. @ManyToOne = relacion real con FOREIGN KEY en la BD
// 2. @DBRef = referencia debil (solo guarda el ID, sin constraint)
// 3. @JoinColumn(name = "USER_ID") define la columna FK
// 4. fetch = FetchType.LAZY: carga perezosa (importante para performance)
// 5. En Oracle: la BD garantiza que USER_ID siempre apunte a un usuario real
// 6. En MongoDB: @DBRef puede apuntar a un documento que ya no existe
// ============================================================================
