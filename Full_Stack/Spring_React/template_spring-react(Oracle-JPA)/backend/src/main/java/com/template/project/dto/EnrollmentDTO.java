/*
  EnrollmentDTO.java
  ---
  Data Transfer Object para inscripciones.
  Se construye a partir de una entidad Enrollment y expone los campos
  necesarios para la respuesta de la API, incluyendo datos del usuario
  y del curso asociados.
*/

package com.template.project.dto;

import com.template.project.model.Enrollment;
import java.time.LocalDateTime;

public class EnrollmentDTO {

    private Long id;
    private Long userId;
    private String userName;
    private Long courseId;
    private String courseName;
    private LocalDateTime enrollmentDate;
    private String status;

    public EnrollmentDTO() {}

    public EnrollmentDTO(Enrollment enrollment) {
        this.id = enrollment.getId();
        this.userId = enrollment.getUser().getId();
        this.userName = enrollment.getUser().getFirstName() + " " + enrollment.getUser().getLastName();
        this.courseId = enrollment.getCourse().getId();
        this.courseName = enrollment.getCourse().getName();
        this.enrollmentDate = enrollment.getEnrollmentDate();
        this.status = enrollment.getStatus();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getUserName() {
        return userName;
    }

    public void setUserName(String userName) {
        this.userName = userName;
    }

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }

    public String getCourseName() {
        return courseName;
    }

    public void setCourseName(String courseName) {
        this.courseName = courseName;
    }

    public LocalDateTime getEnrollmentDate() {
        return enrollmentDate;
    }

    public void setEnrollmentDate(LocalDateTime enrollmentDate) {
        this.enrollmentDate = enrollmentDate;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
