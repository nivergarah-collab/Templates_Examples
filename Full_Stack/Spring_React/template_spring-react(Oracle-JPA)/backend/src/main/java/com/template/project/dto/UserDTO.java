/*
  UserDTO.java
  ---
  Data Transfer Object que expone los datos del usuario al
  cliente sin incluir informacion sensible (como la password).
  Se construye a partir de una entidad User y calcula el campo
  "fullName" automaticamente.
  Equivalente a las funciones toJSON o los DTO que se creaban
  manualmente en los controladores de Express.
*/

package com.template.project.dto;

import com.template.project.model.User;

public class UserDTO {

    private String id;
    private String firstName;
    private String lastName;
    private String fullName;
    private String email;
    private int age;
    private String role;

    public UserDTO(User user) {
        this.id = String.valueOf(user.getId());
        this.firstName = user.getFirstName();
        this.lastName = user.getLastName();
        this.fullName = user.getFirstName() + " " + user.getLastName();
        this.email = user.getEmail();
        this.age = user.getAge() != null ? user.getAge() : 0;
        this.role = user.getRole().name();
    }

    public String getId() {
        return id;
    }

    public String getFirstName() {
        return firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public String getFullName() {
        return fullName;
    }

    public String getEmail() {
        return email;
    }

    public int getAge() {
        return age;
    }

    public String getRole() {
        return role;
    }
}
