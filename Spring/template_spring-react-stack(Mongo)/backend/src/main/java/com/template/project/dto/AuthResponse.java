/*
  AuthResponse.java
  ---
  DTO que encapsula la respuesta de autenticacion. Contiene el
  token JWT y los datos del usuario autenticado (UserDTO).
  Equivalente al JSON que se retornaba en los controladores de
  Express despues de un login exitoso.
*/

package com.template.project.dto;

public class AuthResponse {

    private String token;
    private UserDTO user;

    public AuthResponse() {
    }

    public AuthResponse(String token, UserDTO user) {
        this.token = token;
        this.user = user;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public UserDTO getUser() {
        return user;
    }

    public void setUser(UserDTO user) {
        this.user = user;
    }
}
