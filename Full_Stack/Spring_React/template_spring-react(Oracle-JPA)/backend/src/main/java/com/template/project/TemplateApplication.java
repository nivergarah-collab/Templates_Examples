/*
  TemplateApplication.java
  ---
  Clase principal de la aplicacion Spring Boot.
  Inicia el contexto de Spring, levanta el servidor embebido
  (Tomcat) y configura JPA/Hibernate para Oracle.
  Equivalente a "app.listen(PORT)" del template Express.
*/

package com.template.project;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class TemplateApplication {

    public static void main(String[] args) {
        SpringApplication.run(TemplateApplication.class, args);
    }
}
