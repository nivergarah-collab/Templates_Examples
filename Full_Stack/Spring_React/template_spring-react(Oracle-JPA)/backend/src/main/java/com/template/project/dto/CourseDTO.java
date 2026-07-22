/*
  CourseDTO.java
  ---
  Data Transfer Object para cursos.
  Se construye a partir de una entidad Course y expone los campos
  necesarios para la respuesta de la API.
*/

package com.template.project.dto;

import com.template.project.model.Course;

public class CourseDTO {

    private Long id;
    private String name;
    private String code;
    private String description;
    private Integer credits;
    private Boolean active;

    public CourseDTO() {}

    public CourseDTO(Course course) {
        this.id = course.getId();
        this.name = course.getName();
        this.code = course.getCode();
        this.description = course.getDescription();
        this.credits = course.getCredits();
        this.active = course.getActive();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Integer getCredits() {
        return credits;
    }

    public void setCredits(Integer credits) {
        this.credits = credits;
    }

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }
}
