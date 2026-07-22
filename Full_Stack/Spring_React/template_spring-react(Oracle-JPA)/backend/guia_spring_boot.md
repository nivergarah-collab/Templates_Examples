# Guia de Spring Boot

## Introduccion

Spring Boot es un framework de Java que simplifica la creacion de aplicaciones basadas en Spring. Sigue el principio de "convencion sobre configuracion", lo que significa que muchas decisiones ya estan tomadas por el framework y solo necesitas configurar lo especifico de tu aplicacion.

## Estructura del proyecto Maven

```
backend/
├── pom.xml                    # Configuracion Maven (dependencias, build)
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/template/project/
│   │   │       ├── TemplateApplication.java   # Clase principal
│   │   │       ├── config/                    # Configuraciones
│   │   │       ├── controller/                # Controladores REST
│   │   │       ├── dto/                       # Data Transfer Objects
│   │   │       ├── model/                     # Entidades JPA
│   │   │       ├── repository/                # Repositorios JPA
│   │   │       ├── security/                  # Seguridad JWT
│   │   │       ├── service/                   # Logica de negocio
│   │   │       └── websocket/                 # WebSocket STOMP
│   │   └── resources/
│   │       ├── application.properties         # Configuracion de la app
│   │       └── application-example.properties # Template de config
│   └── test/
│       └── java/com/template/project/
│           └── TemplateApplicationTests.java  # Tests
├── guia_spring_boot.md        # Este archivo
```

### Comparacion con Express

```
backend-express/
├── package.json               Equivalente a pom.xml
├── src/
│   ├── config/                Equivalente a config/
│   ├── controllers/           Equivalente a controller/
│   ├── dao/                   Equivalente a repository/
│   ├── dto/                   Igual: dto/
│   ├── models/                Equivalente a model/
│   ├── routes/                Integrado en controller/
│   ├── services/              Equivalente a service/
│   ├── utils/                 Distribuido en varias capas
│   └── app.js                 Equivalente a TemplateApplication.java
├── .env                       Equivalente a application.properties
└── test/                      Equivalente a test/
```

## pom.xml (Equivalente a package.json)

Maven es la herramienta de build y gestion de dependencias. El `pom.xml` define:

- **Parent**: hereda configuracion de Spring Boot (versiones de dependencias)
- **Dependencies**: bibliotecas que usa el proyecto
- **Build plugins**: plugins de Maven (como spring-boot-maven-plugin)

**Express:** `npm install express mongoose passport jsonwebtoken bcryptjs`
**Spring Boot:** Agregas dependencias al `pom.xml` y Maven las descarga automaticamente.

## application.properties (Equivalente a .env)

Configura la aplicacion sin necesidad de variables de entorno:

```properties
server.port=8080                     # PORT en Express
spring.datasource.url=...            # Conexion Oracle (antes MONGO_URI)
spring.jpa.hibernate.ddl-auto=update # Auto-genera tablas (antes mongoose)
jwt.secret=...                       # JWT_SECRET en Express
spring.mail.username=...             # EMAIL_USER en Express
```

## @SpringBootApplication

Es una combinacion de tres anotaciones:
- `@Configuration`: marca la clase como fuente de definicion de beans
- `@EnableAutoConfiguration`: configura Spring Boot automaticamente
- `@ComponentScan`: escanea el paquete en busca de componentes

En Express, todo esto se hacia manualmente: importabas modulos, configurabas middleware, conectabas a la DB.

```java
@SpringBootApplication
public class TemplateApplication {
    public static void main(String[] args) {
        SpringApplication.run(TemplateApplication.class, args);
    }
}
```

`SpringApplication.run()` inicia el servidor embebido (Tomcat), conecta a Oracle via JPA, configura seguridad, y levanta la aplicacion.

## Ciclo de vida de la aplicacion

### Express
```
1. npm install (descarga dependencias)
2. node src/app.js (inicia la app)
3. Express crea el servidor
4. Conexion a MongoDB (mongoose.connect)
5. Escuchando en el puerto
```

### Spring Boot
```
1. mvn clean install (compila y descarga dependencias)
2. mvn spring-boot:run (inicia la app)
3. Spring Boot crea el contexto IoC
4. Escanea componentes (@Service, @Repository, etc.)
5. Inyecta dependencias
6. Conecta a Oracle (spring.datasource.url)
7. Hibernate genera las tablas (ddl-auto=update)
8. Inicia el servidor Tomcat
9. Escuchando en el puerto
```

## Perfiles (Profiles)

Spring Boot permite tener configuraciones diferentes por entorno:

```properties
# application-dev.properties
server.port=8080
spring.datasource.url=jdbc:oracle:thin:@localhost:1521:XE

# application-prod.properties
server.port=80
spring.datasource.url=jdbc:oracle:thin:@prod-host:1521:PROD
```

Se activan con: `--spring.profiles.active=dev`

En Express se usaba: `NODE_ENV=development node app.js` y archivos `.env` separados.

## Resumen

| Concepto | Express | Spring Boot |
|----------|---------|-------------|
| Gestion dependencias | npm / package.json | Maven / pom.xml |
| Configuracion | .env | application.properties |
| Punto de entrada | app.js | TemplateApplication.java |
| Inicio de app | node app.js | mvn spring-boot:run |
| Servidor web | Express (sobre Node) | Tomcat embebido |
| Conexion DB | mongoose.connect() | spring.datasource.url (JDBC) |
| ORM | Mongoose (ODM) | Hibernate (JPA) |
| Perfiles | NODE_ENV | spring.profiles.active |
| Escaneo | require() manual | @ComponentScan automatico |
| Inyeccion | Manual (new Clase()) | Automatica (@Autowired / constructor) |

Spring Boot es mas rigido en estructura pero ofrece mas automatizacion. Lo que en Express haces paso a paso, Spring Boot lo hace automaticamente siguiendo convenciones.
