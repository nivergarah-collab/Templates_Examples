/*
  AuthController.java
  ---
  Controlador REST para autenticacion y gestion de usuarios.
  Rutas:
    POST /api/auth/register  - Registro de nuevo usuario
    POST /api/auth/login     - Inicio de sesion
    GET  /api/auth/me        - Obtener usuario actual (token requerido)
    POST /api/auth/logout    - Cerrar sesion (solo OK, stateless)
    POST /api/auth/forgot-password - Solicitar restablecimiento
    POST /api/auth/reset-password  - Restablecer contrasena
    GET  /api/auth/users     - Listar todos (solo ADMIN)
    DELETE /api/auth/users/{id} - Eliminar usuario (solo ADMIN)
  Equivalente a auth.router.js + users.router.js del template Express.
*/

package com.template.project.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.template.project.dto.AuthResponse;
import com.template.project.dto.LoginRequest;
import com.template.project.dto.RegisterRequest;
import com.template.project.dto.UserDTO;
import com.template.project.model.User;
import com.template.project.service.EmailService;
import com.template.project.service.JwtService;
import com.template.project.service.UserService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final JwtService jwtService;
    private final EmailService emailService;
    private final AuthenticationManager authenticationManager;

    public AuthController(UserService userService, JwtService jwtService,
                          EmailService emailService,
                          AuthenticationManager authenticationManager) {
        this.userService = userService;
        this.jwtService = jwtService;
        this.emailService = emailService;
        this.authenticationManager = authenticationManager;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        UserDTO userDTO = userService.register(request);
        User user = userService.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("Error al recuperar usuario"));
        String token = jwtService.generateToken(user);
        return ResponseEntity.ok(new AuthResponse(token, userDTO));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = (User) authentication.getPrincipal();
        String token = jwtService.generateToken(user);
        UserDTO userDTO = new UserDTO(user);

        return ResponseEntity.ok(new AuthResponse(token, userDTO));
    }

    @GetMapping("/me")
    public ResponseEntity<UserDTO> getCurrentUser(Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        return ResponseEntity.ok(new UserDTO(user));
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout() {
        return ResponseEntity.ok(Map.of("message", "Sesion cerrada exitosamente"));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        if (email == null || email.isEmpty()) {
            throw new IllegalArgumentException("El email es obligatorio");
        }

        userService.findByEmail(email).ifPresent(user -> {
            String token = jwtService.generatePasswordResetToken(email);
            emailService.sendPasswordResetEmail(email, token);
        });

        return ResponseEntity.ok(Map.of("message", "Si el email existe, recibiras un correo"));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, String>> resetPassword(@RequestBody Map<String, String> body) {
        String token = body.get("token");
        String newPassword = body.get("password");

        if (token == null || newPassword == null || newPassword.length() < 8) {
            throw new IllegalArgumentException("Token invalido o contrasena muy corta");
        }

        if (!jwtService.validateToken(token)) {
            throw new IllegalArgumentException("Token invalido o expirado");
        }

        String email = jwtService.extractEmail(token);
        userService.updatePassword(email, newPassword);

        return ResponseEntity.ok(Map.of("message", "Contrasena restablecida exitosamente"));
    }

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<java.util.List<UserDTO>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @DeleteMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> deleteUser(@PathVariable String id) {
        userService.deleteUser(id);
        return ResponseEntity.ok(Map.of("message", "Usuario eliminado exitosamente"));
    }
}
