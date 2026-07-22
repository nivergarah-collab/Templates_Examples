/*
  ProductWebSocketHandler.java
  ---
  Controlador STOMP para operaciones de productos via WebSocket.
  Los clientes se suscriben a /topic/products para recibir
  actualizaciones en tiempo real.
  Metodos:
    - /app/products/create: crea un producto (requiere ADMIN)
    - /app/products/delete: elimina un producto (requiere ADMIN)
  Ambos metodos verifican el rol ADMIN extrayendo el token JWT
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

import com.template.project.dto.ProductDTO;
import com.template.project.service.JwtService;
import com.template.project.service.ProductService;

@Controller
public class ProductWebSocketHandler {

    private final ProductService productService;
    private final JwtService jwtService;

    public ProductWebSocketHandler(ProductService productService, JwtService jwtService) {
        this.productService = productService;
        this.jwtService = jwtService;
    }

    @MessageMapping("/products/create")
    @SendTo("/topic/products")
    public ProductDTO createProduct(@Payload ProductDTO data,
                                    SimpMessageHeaderAccessor headerAccessor) {
        checkAdminRole(headerAccessor);
        return productService.createProduct(data);
    }

    @MessageMapping("/products/delete")
    @SendTo("/topic/products")
    public String deleteProduct(@Payload String productId,
                                SimpMessageHeaderAccessor headerAccessor) {
        checkAdminRole(headerAccessor);
        productService.deleteProduct(productId);
        return "deleted";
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
