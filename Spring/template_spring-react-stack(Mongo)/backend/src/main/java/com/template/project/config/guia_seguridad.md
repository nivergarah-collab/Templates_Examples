# Guia de Seguridad con Spring Security + JWT

## Introduccion

Spring Security es el framework de autenticacion y autorizacion de Spring. En el template Express, la seguridad se implementaba con Passport.js y middlewares personalizados. En Spring Boot, todo esta integrado en el framework.

## Flujo completo de autenticacion JWT

### Express
```
1. POST /api/auth/login
2. passport.authenticate("local") verifica email/password
3. jwt.sign() crea el token
4. res.json({ token, user })

En cada request protegido:
5. authMiddleware extrae token del header
6. jwt.verify() valida el token
7. req.user = datos del usuario
8. Siguiente middleware/controlador
```

### Spring Boot
```
1. POST /api/auth/login
2. AuthenticationManager.authenticate() verifica credenciales
3. JwtService.generateToken() crea el token
4. ResponseEntity.ok({ token, user })

En cada request protegido:
5. JwtAuthFilter (OncePerRequestFilter) extrae token del header
6. JwtService valida el token
7. SecurityContextHolder.getContext().setAuthentication()
8. Controlador accede a Authentication.getPrincipal()
```

## Componentes clave

### 1. SecurityFilterChain (Equivalente a la configuracion de Passport)

Define las reglas de seguridad: que rutas son publicas, cuales requieren autenticacion, politicas CORS, CSRF, etc.

**Express:**
```js
app.use("/api/auth", authRouter);
app.use("/api/products", productRouter);
app.use(authMiddleware);
```

**Spring Boot:**
```java
@Bean
public SecurityFilterChain filterChain(HttpSecurity http) {
    http
        .csrf(csrf -> csrf.disable())
        .sessionManagement(sm -> sm.sessionCreationPolicy(STATELESS))
        .authorizeHttpRequests(auth -> auth
            .requestMatchers("/api/auth/**").permitAll()
            .requestMatchers(GET, "/api/products/**").permitAll()
            .anyRequest().authenticated()
        )
        .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
    return http.build();
}
```

### 2. JwtAuthFilter (Equivalente a auth.middleware.js)

Es un filtro que se ejecuta en cada peticion. Extrae el token del header `Authorization: Bearer <token>`, lo valida y establece la autenticacion en el contexto de Spring.

**Express middleware:**
```js
const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "No autorizado" });
    jwt.verify(token, SECRET, (err, decoded) => {
        if (err) return res.status(401).json({ error: "Token invalido" });
        req.user = decoded;
        next();
    });
};
```

**Spring Boot JwtAuthFilter:**
```java
@Component
public class JwtAuthFilter extends OncePerRequestFilter {
    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            // Validar y establecer autenticacion
            SecurityContextHolder.getContext().setAuthentication(authToken);
        }
        chain.doFilter(request, response);
    }
}
```

### 3. UserDetailsService (Equivalente a la estrategia local de Passport)

Carga un usuario desde la base de datos por su email.

**Express (Passport Local Strategy):**
```js
passport.use(new LocalStrategy(
    (email, password, done) => {
        User.findOne({ email }, (err, user) => {
            if (!user) return done(null, false);
            bcrypt.compare(password, user.password, (err, match) => {
                if (!match) return done(null, false);
                return done(null, user);
            });
        });
    }
));
```

**Spring Boot:**
```java
@Service
public class UserDetailsServiceImpl implements UserDetailsService {
    @Override
    public UserDetails loadUserByUsername(String email) {
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new UsernameNotFoundException("Usuario no encontrado"));
    }
}
```

### 4. BCrypt (Equivalente a bcryptjs en Express)

```java
@Bean
public PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
}
```

Uso: `passwordEncoder.encode(password)` para hashear, `passwordEncoder.matches(raw, hash)` para verificar.

### 5. @PreAuthorize (Equivalente a middlewares de rol)

**Express:**
```js
const isAdmin = (req, res, next) => {
    if (req.user.role !== "ADMIN") return res.status(403).json({ error: "Prohibido" });
    next();
};
router.delete("/users/:id", isAdmin, controller.delete);
```

**Spring Boot:**
```java
@DeleteMapping("/users/{id}")
@PreAuthorize("hasRole('ADMIN')")
public ResponseEntity<?> deleteUser(@PathVariable String id) {
    userService.deleteUser(id);
    return ResponseEntity.ok().build();
}
```

### 6. SecurityContextHolder (Equivalente a req.user)

En Express, los datos del usuario autenticado se almacenan en `req.user`.

En Spring Boot, se almacenan en `SecurityContextHolder`:
```java
Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
User user = (User) authentication.getPrincipal();
```

O puedes inyectar directamente `Authentication` en el controlador:
```java
@GetMapping("/me")
public UserDTO getMe(Authentication authentication) {
    User user = (User) authentication.getPrincipal();
    return new UserDTO(user);
}
```

## Resumen de correspondencias

| Concepto | Express | Spring Boot |
|----------|---------|-------------|
| Config security | passport.config.js | SecurityConfig.java |
| Auth middleware | auth.middleware.js | JwtAuthFilter.java |
| User loader | LocalStrategy | UserDetailsServiceImpl |
| Password hash | bcryptjs | BCryptPasswordEncoder |
| Role check | middleware manual | @PreAuthorize |
| User en request | req.user | SecurityContextHolder / Authentication |
| JWT sign | jwt.sign() | JwtService.generateToken() |
| JWT verify | jwt.verify() | JwtService.isTokenValid() |
