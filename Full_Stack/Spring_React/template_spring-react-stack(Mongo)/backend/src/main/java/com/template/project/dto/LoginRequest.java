/*
  LoginRequest.java
  ---
  DTO que recibe las credenciales de inicio de sesion enviadas
  por el cliente. Usa validaciones Jakarta (@NotBlank) para
  asegurar que email y password no esten vacios.
  Equivalente al body que se recibia en req.body en Express.
*/

package com.template.project.dto;

import jakarta.validation.constraints.NotBlank;

public class LoginRequest {

    @NotBlank(message = "El email es obligatorio")
    private String email;

    @NotBlank(message = "La contrasena es obligatoria")
    private String password;

    public LoginRequest() {
    }

    public LoginRequest(String email, String password) {
        this.email = email;
        this.password = password;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }
}
