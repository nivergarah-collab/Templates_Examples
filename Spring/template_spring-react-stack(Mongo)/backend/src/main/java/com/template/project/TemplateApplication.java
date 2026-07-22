/*
  TemplateApplication.java
  ---
  Clase principal de la aplicacion Spring Boot.
  Inicia el contexto de Spring, levanta el servidor embebido
  (Tomcat) y activa la auditoria de MongoDB (@EnableMongoAuditing)
  para que @CreatedDate y @LastModifiedDate funcionen.
  Equivalente a "app.listen(PORT)" y "mongoose.connect()" del
  template Express.
*/

package com.template.project;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.mongodb.config.EnableMongoAuditing;

@SpringBootApplication
@EnableMongoAuditing
public class TemplateApplication {

    public static void main(String[] args) {
        SpringApplication.run(TemplateApplication.class, args);
    }
}
