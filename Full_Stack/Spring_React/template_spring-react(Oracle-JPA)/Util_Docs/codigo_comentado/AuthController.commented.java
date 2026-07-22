// ============================================================================
// AuthController.java — VERSION COMENTADA (para estudio)
// ============================================================================
// Este archivo es UNA COPIA del original con comentarios EXTENSOS.
// El archivo real (sin comentarios) esta en:
//   backend/src/main/java/com/template/project/controller/AuthController.java
//
// Proposito de este archivo:
//   Entender CADA LINEA del controlador de autenticacion, su equivalente
//   en Express/JS, y por que se hace asi en Spring Boot.
//
// Como usar:
//   1. Lee esta version comentada primero
//   2. Luego abre el archivo real para verlo "limpio"
//   3. Compara ambos
// ============================================================================

// ---
// PACKAGE: es como la "carpeta virtual" del archivo.
// En Express: no existe equivalente. Los archivos JS se importan por ruta.
// En Java: el package DEBE coincidir con la estructura de carpetas.
//   com.template.project.controller → src/main/java/com/template/project/controller/
// ---
package com.template.project.controller;

// ---
// IMPORT: es como import en JS.
//   JS: import { UserDTO } from "../dto/UserDTO.js";
//   Java: import com.template.project.dto.UserDTO;
//
// La unica diferencia es que en Java las importaciones son explicitas
// (cada clase se importa individualmente), mientras que en JS puedes
// importar archivos enteros.
// ---
import com.template.project.dto.AuthResponse;
import com.template.project.dto.LoginRequest;
import com.template.project.dto.RegisterRequest;
import com.template.project.dto.UserDTO;
import com.template.project.service.JwtService;
import com.template.project.service.UserService;
import com.template.project.service.EmailService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

// ---
// @RestController
// Es la anotacion que le dice a Spring: "esta clase maneja peticiones HTTP".
// Equivalente Express: const router = Router();  +  export default router;
//
// @RequestMapping("/api/auth")
// Es el prefijo de ruta para TODOS los endpoints de esta clase.
// Equivalente Express: app.use("/api/auth", authRouter);
// ---
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    // ---
    // @Autowired
    // Inyeccion de dependencias. Spring crea una instancia de cada servicio
    // y la "inyecta" aqui automaticamente. No necesitas hacer new JwtService().
    //
    // Equivalente Express:
    //   import { jwtService } from "../services/jwtService.js";
    //   (en Express lo importas, en Spring se lo pides a Spring)
    // ---
    @Autowired
    private UserService userService;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private EmailService emailService;

    @Autowired
    private AuthenticationManager authenticationManager;

    // ========================================================================
    // POST /api/auth/register
    // ========================================================================
    // Equivalente Express:
    //   router.post("/register", sessionController.register);
    //
    // @Valid: activa las validaciones definidas en RegisterRequest
    //   (como email @NotBlank, password @Size(min=8))
    //
    // @RequestBody: Spring convierte automaticamente el JSON del body
    //   en un objeto RegisterRequest. Como req.body pero automatico.
    // ---
    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {

        // ---
        // userService.register() hace:
        //   1. Verifica email unico
        //   2. Hashea password con BCrypt
        //   3. Crea el usuario en MongoDB
        //   4. Devuelve UserDTO (sin password)
        //
        // Equivalente Express en sessionController.js:
        //   const exists = await userRepository.getUserByEmail(email);
        //   const hashedPassword = await bcrypt.hash(password, 10);
        //   const user = await userRepository.createUser({...});
        //   const token = generateToken(user);
        //   res.cookie("tokens", token, {...});
        //   res.status(201).json({ payload: new UserDTO(user) });
        //
        // Diferencia: en Express el controlador maneja TODO (valida, crea,
        // genera token, setea cookie). En Spring, el controlador solo
        // ORQUESTA: llama a servicios que hacen cada tarea.
        // ---
        UserDTO userDTO = userService.register(request);

        // ---
        // En Express: generateToken(user)
        // En Spring: jwtService.generateToken(userDetails)
        // ---
        String token = jwtService.generateToken(userService.findByEmail(request.getEmail()).orElseThrow());

        // ---
        // ResponseEntity.created() = res.status(201)
        // ResponseEntity.ok() = res.status(200)
        //
        // AuthResponse es un DTO que contiene { token, user }
        // Spring serializa automaticamente a JSON.
        //
        // En Express: res.status(201).json({ status: "success", payload: new AuthResponse(token, userDTO) })
        // En Spring: return ResponseEntity.status(201).body(new AuthResponse(token, userDTO))
        // ---
        return ResponseEntity.status(201).body(new AuthResponse(token, userDTO));
    }

    // ========================================================================
    // POST /api/auth/login
    // ========================================================================
    // Equivalente Express:
    //   router.post("/login", passport.authenticate("login", {...}), sessionController.login);
    //
    // AuthenticationManager.authenticate() es el equivalente a
    // passport.authenticate("login") — Spring Security maneja la autenticacion.
    //
    // UsernamePasswordAuthenticationToken es como { email, password } en Express.
    //
    // Flujo:
    //   1. Spring toma email+password del request
    //   2. Llama a UserDetailsServiceImpl.loadUserByUsername(email) para buscar el user
    //   3. Compara password con BCryptPasswordEncoder
    //   4. Si ok: devuelve Authentication (user autenticado)
    //   5. Si no: lanza exception (401)
    // ---
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {

        // ---
        // Crea el token de autenticacion con email y password
        // Equivalente: { username: email, password: password } en Passport
        // ---
        UsernamePasswordAuthenticationToken authToken =
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword());

        // ---
        // authenticationManager.authenticate() hace todo el trabajo:
        //   1. Busca usuario en BD
        //   2. Verifica password
        //   3. Si falla: lanza AuthenticationException (Spring responde 401)
        //   4. Si ok: devuelve Authentication con el usuario
        //
        // Equivalente Express:
        //   passport.authenticate("login", (err, user, info) => {
        //     if (!user) return res.status(401).json(...);
        //     // sigue...
        //   })(req, res, next);
        // ---
        Authentication authentication = authenticationManager.authenticate(authToken);

        // ---
        // Extrae el UserDetails del objeto Authentication
        // UserDetails = el usuario autenticado (tiene getUsername, getPassword, getAuthorities)
        // ---
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();

        // ---
        // Genera el JWT con los datos del usuario
        // Equivalente: generateToken(user) en passport.config.js
        // ---
        String token = jwtService.generateToken(userDetails);

        // ---
        // Busca el usuario completo para crear el UserDTO
        // userDetails.getUsername() = email (porque asi lo configuramos en User.java)
        // ---
        UserDTO userDTO = userService.findByEmail(userDetails.getUsername())
                .map(UserDTO::new)
                .orElseThrow();

        // ---
        // Responde con token + datos del usuario
        // En Express: res.json({ status: "success", payload: new UserDTO(user) })
        //   + seteo de cookie (aca no usamos cookie, el frontend guarda el token)
        // ---
        return ResponseEntity.ok(new AuthResponse(token, userDTO));
    }

    // ========================================================================
    // GET /api/auth/me
    // ========================================================================
    // Devuelve el usuario actual basado en el token JWT.
    //
    // Spring Security ya autentico al usuario via JwtAuthFilter.
    // Puedes obtenerlo del SecurityContextHolder.
    //
    // Equivalente Express:
    //   router.get("/current", authenticateJWT, sessionController.current);
    //   controller: req.user -> new UserDTO(req.user) -> res.json(...)
    // ---
    @GetMapping("/me")
    public ResponseEntity<?> me(Authentication authentication) {

        // ---
        // Spring inyecta Authentication directamente si el usuario esta autenticado.
        // No necesitas hacer SecurityContextHolder.getContext().getAuthentication()
        //
        // authentication.getName() = email (porque UserDetails.getUsername() = email)
        // ---
        UserDTO userDTO = userService.findByEmail(authentication.getName())
                .map(UserDTO::new)
                .orElseThrow();

        return ResponseEntity.ok(userDTO);
    }

    // ========================================================================
    // POST /api/auth/logout
    // ========================================================================
    // Como usamos JWT stateless, no hay sesion que cerrar del lado del servidor.
    // El frontend solo elimina el token de localStorage.
    //
    // Equivalente Express:
    //   router.post("/logout", sessionController.logout);
    //   controller: res.clearCookie("tokens"); res.json({ message: "Sesion finalizada" });
    // ---
    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        return ResponseEntity.ok(Map.of("message", "Sesion finalizada"));
    }

    // ========================================================================
    // POST /api/auth/forgot-password
    // ========================================================================
    // Equivalente Express:
    //   router.post("/forgot-password", sessionController.forgotPassword);
    // ---
    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> body) {

        // ---
        // Map<String, String> es una forma rapida de recibir JSON simple
        // sin crear un DTO. Equivalente a req.body en Express.
        // ---
        String email = body.get("email");

        // Busca el usuario (respuesta generica por seguridad, no revelar si existe)
        var userOpt = userService.findByEmail(email);
        if (userOpt.isPresent()) {
            var user = userOpt.get();

            // Genera token de reset con JwtService
            // Equivalente: generateResetToken(user) en passport.config.js
            String token = jwtService.generateResetToken(user);

            // Envia email con el token
            // Equivalente: emailService.sendPasswordResetEmail(email, token) en Express
            emailService.sendPasswordResetEmail(email, token);
        }

        // Siempre responder lo mismo (no revelar si el email existe)
        return ResponseEntity.ok(Map.of("message",
                "Si el email existe, recibiras un enlace de recuperacion"));
    }

    // ========================================================================
    // POST /api/auth/reset-password
    // ========================================================================
    // Equivalente Express:
    //   router.post("/reset-password", sessionController.resetPassword);
    // ---
    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> body) {
        String token = body.get("token");
        String password = body.get("password");

        // Verifica token y actualiza password (en UserService)
        userService.resetPassword(token, password);

        return ResponseEntity.ok(Map.of("message", "Contrasena actualizada correctamente"));
    }

    // ========================================================================
    // GET /api/auth/users (solo admin)
    // ========================================================================
    // @PreAuthorize("hasRole('ADMIN')") = authorize("admin") en Express
    //
    // Equivalente Express:
    //   router.get("/users", authenticateJWT, authorize("admin"), sessionController.listUsers);
    // ---
    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> listUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    // ========================================================================
    // DELETE /api/auth/users/{id} (solo admin)
    // ========================================================================
    // @PathVariable = req.params.id en Express
    //
    // Equivalente Express:
    //   router.delete("/users/:uid", authenticateJWT, authorize("admin"), sessionController.deleteUser);
    // ---
    @DeleteMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteUser(@PathVariable String id) {
        userService.deleteUser(id);
        return ResponseEntity.ok(Map.of("message", "Usuario eliminado"));
    }
}
// ============================================================================
// RESUMEN: Lo que aprendiste aqui
// ============================================================================
// 1. @RestController + @RequestMapping definen la clase como controlador REST
// 2. @Autowired inyecta servicios (como import pero automatico)
// 3. @PostMapping/@GetMapping definen endpoints (como router.post/router.get)
// 4. @RequestBody convierte JSON a objeto (como req.body)
// 5. @PathVariable extrae segmentos de URL (como req.params)
// 6. ResponseEntity.ok()/created() reemplazan res.json()/res.status()
// 7. @PreAuthorize reemplaza middleware authorize()
// 8. AuthenticationManager.authenticate() reemplaza passport.authenticate()
// ============================================================================
