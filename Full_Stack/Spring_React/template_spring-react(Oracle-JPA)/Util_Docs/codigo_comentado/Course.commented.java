// ============================================================================
// Course.java — VERSION COMENTADA (para estudio)
// ============================================================================
// Este archivo es UNA COPIA del original con comentarios EXTENSOS.
// Archivo real: backend/src/main/java/com/template/project/model/Course.java
//
// Proposito de este archivo:
//   Entender como se define una entidad JPA que mapea a una tabla Oracle.
//   Comparar con un schema de Mongoose en Express.
//
// Diferencia fundamental con MongoDB:
//   - MongoDB: @Document(collection = "courses") — schema flexible, sin tablas
//   - Oracle:  @Entity + @Table(name = "COURSES") — estructura fija con columnas
// ============================================================================

package com.template.project.model;

// ---
// Jakarta Persistence (JPA): es el estandar de Java para mapeo objeto-relacional.
// Equivalente a Mongoose en Express.
//
// Los imports de JPA reemplazan:
//   mongoose.Schema, mongoose.model, mongoose.Schema.Types
//
// En Express: const courseSchema = new mongoose.Schema({ ... });
// En JPA:     anotaciones @Entity, @Table, @Column, etc.
// ---
import jakarta.persistence.*;
import java.time.LocalDateTime;

// ---
// @Entity
// Le dice a JPA: "esta clase es una entidad que se mapea a una tabla de BD".
// Equivalente a: mongoose.model("Course", courseSchema)
//   pero en JPA primero defines la clase y JPA crea la tabla automaticamente
//   (si ddl-auto=update).
//
// @Table(name = "COURSES")
// Especifica el nombre de la tabla en Oracle.
// Si no pones @Table, JPA usa el nombre de la clase (Course → COURSE).
// ---
@Entity
@Table(name = "COURSES")
public class Course {

    // ========================================================================
    // ID: la gran diferencia con MongoDB
    // ========================================================================
    // MongoDB:
    //   @Id
    //   private String id;  // ObjectId autogenerado "6628f1a2b3c4d5e6f7a8b9c0"
    //
    // Oracle/JPA:
    //   El ID es un Long (numero entero) generado por una SECUENCIA Oracle.
    //   Una secuencia es un objeto de BD que genera numeros unicos y secuenciales.
    //
    // @GeneratedValue(strategy = GenerationType.SEQUENCE)
    //   Le dice a JPA: "el ID lo genera una secuencia de la BD".
    //
    // @SequenceGenerator(name = "course_seq", sequenceName = "COURSE_SEQ", allocationSize = 1)
    //   Configura la secuencia:
    //     - name: nombre interno para referenciarla en @GeneratedValue
    //     - sequenceName: nombre real de la secuencia en Oracle
    //     - allocationSize: cuantos IDs "reserva" de una vez (1 = sin saltos)
    //
    // En Oracle: CREATE SEQUENCE COURSE_SEQ START WITH 1 INCREMENT BY 1;
    // ---
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "course_seq")
    @SequenceGenerator(name = "course_seq", sequenceName = "COURSE_SEQ", allocationSize = 1)
    private Long id;

    // ========================================================================
    // @Column(name = "NAME", nullable = false)
    // ========================================================================
    // Define una columna en la tabla Oracle.
    //
    // @Column es equivalente a @Field en MongoDB, pero con mas opciones:
    //   - name: nombre de la columna en Oracle (NAME, no name)
    //   - nullable: si puede ser NULL (false = NOT NULL)
    //   - unique: si debe ser unico (como @Indexed en MongoDB)
    //   - length: tamaño maximo para Strings
    //
    // En MongoDB:
    //   @Field("name")
    //   private String name;  // sin restricciones de null/unique
    //
    // En Oracle:
    //   Si no marcas nullable = false, la columna permite NULL
    // ---
    @Column(name = "NAME", nullable = false)
    private String name;

    @Column(name = "CODE", nullable = false, unique = true)
    private String code;

    @Column(name = "DESCRIPTION")
    private String description;

    @Column(name = "CREDITS")
    private Integer credits = 0;

    @Column(name = "ACTIVE", nullable = false)
    private Boolean active = true;

    @Column(name = "CREATED_AT")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "UPDATED_AT")
    private LocalDateTime updatedAt = LocalDateTime.now();

    // ========================================================================
    // Constructor vacio (REQUERIDO por JPA)
    // ========================================================================
    // JPA necesita un constructor sin argumentos para crear instancias
    // cuando lee registros de la BD.
    //
    // En MongoDB no es necesario gracias a la naturaleza dinamica de JS.
    // En Java, si no tienes constructor vacio, JPA lanza error.
    // ---
    public Course() {}

    // Constructor con campos principales
    public Course(String name, String code, String description, Integer credits) {
        this.name = name;
        this.code = code;
        this.description = description;
        this.credits = credits;
    }

    // ========================================================================
    // Getters y Setters
    // ========================================================================
    // En Java, los campos son private. Spring necesita getters para
    // serializar a JSON y setters para deserializar desde JSON.
    //
    // En Express: res.json(product) funciona porque JS accede directamente
    // a las propiedades del objeto. En Java: Spring llama a product.getId().
    //
    // Lombok (@Data, @Getter, @Setter) puede generarlos automaticamente,
    // pero en este template los escribimos explicitamente para aprender.
    // ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Integer getCredits() { return credits; }
    public void setCredits(Integer credits) { this.credits = credits; }

    public Boolean getActive() { return active; }
    public void setActive(Boolean active) { this.active = active; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
// ============================================================================
// RESUMEN: JPA vs MongoDB en este archivo
// ============================================================================
// 1. @Entity + @Table reemplazan @Document(collection = "...")
// 2. @Column reemplaza @Field, con opciones extra (nullable, unique)
// 3. El ID es Long con secuencia Oracle, no String con ObjectId
// 4. Necesitas constructor vacio (JPA requirement)
// 5. Necesitas getters/setters (Spring requirement)
// 6. Los timestamps se manejan manualmente con LocalDateTime
// ============================================================================
