/*
  CourseWebSocketHandler.java
  ---
  Controlador STOMP para operaciones de cursos via WebSocket.
  Los clientes se suscriben a /topic/courses para recibir
  actualizaciones en tiempo real.
  Metodos:
    - /app/courses/create: crea un curso (requiere ADMIN/TEACHER)
    - /app/courses/delete: elimina un curso (requiere ADMIN)
  Ambos metodos verifican el rol extrayendo el token JWT
  del header nativo "Authorization" del frame STOMP.
  Equivalente a los eventos "product:create" y "product:delete"
  de socket.io en el template Express.
*/

package com.template.project.websocket;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.stereotype.Controller;

import com.template.project.dto.CourseDTO;
import com.template.project.service.CourseService;
import com.template.project.service.JwtService;

@Controller
public class CourseWebSocketHandler {

    private final CourseService courseService;
    private final JwtService jwtService;

    public CourseWebSocketHandler(CourseService courseService, JwtService jwtService) {
        this.courseService = courseService;
        this.jwtService = jwtService;
    }

    @MessageMapping("/courses/create")
    @SendTo("/topic/courses")
    public CourseDTO createCourse(@Payload CourseDTO data,
                                    SimpMessageHeaderAccessor headerAccessor) {
        checkAdminOrTeacherRole(headerAccessor);
        return courseService.createCourse(data);
    }

    @MessageMapping("/courses/delete")
    @SendTo("/topic/courses")
    public String deleteCourse(@Payload String courseId,
                                SimpMessageHeaderAccessor headerAccessor) {
        checkAdminRole(headerAccessor);
        courseService.deleteCourse(Long.parseLong(courseId));
        return "deleted";
    }

    private void checkAdminOrTeacherRole(SimpMessageHeaderAccessor headerAccessor) {
        String authHeader = headerAccessor.getFirstNativeHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new IllegalArgumentException("No autorizado: token requerido");
        }
        String token = authHeader.substring(7);
        String role = jwtService.extractRole(token);
        if (!"ADMIN".equals(role) && !"TEACHER".equals(role)) {
            throw new IllegalArgumentException("No autorizado: se requiere rol ADMIN o TEACHER");
        }
    }

    private void checkAdminRole(SimpMessageHeaderAccessor headerAccessor) {
        String authHeader = headerAccessor.getFirstNativeHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new IllegalArgumentException("No autorizado: token requerido");
        }
        String token = authHeader.substring(7);
        String role = jwtService.extractRole(token);
        if (!"ADMIN".equals(role)) {
            throw new IllegalArgumentException("No autorizado: se requiere rol ADMIN");
        }
    }
}
