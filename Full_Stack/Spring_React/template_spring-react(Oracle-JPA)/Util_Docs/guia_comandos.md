# Guia de comandos — Comparacion JS/Node vs Java/Spring/Maven (Oracle)

## Indice
1. [Gestion de dependencias](#1-gestion-de-dependencias)
2. [Ejecucion del proyecto](#2-ejecucion-del-proyecto)
3. [Estructura de archivos](#3-estructura-de-archivos)
4. [Testing](#4-testing)
5. [Construccion y empaquetado](#5-construccion-y-empaquetado)
6. [Comandos utiles de Java/Maven](#6-comandos-utiles-de-javamaven)
7. [Oracle: comandos utiles](#7-oracle-comandos-utiles)

---

## 1. Gestion de dependencias

| JS/Node (npm)                 | Java (Maven)                  | Descripcion                                   |
|-------------------------------|-------------------------------|-----------------------------------------------|
| `npm init`                    | `mvn archetype:generate`      | Inicializar proyecto                          |
| `npm install`                 | `mvn clean install`           | Descargar e instalar dependencias             |
| `npm install express`         | Agregar en `pom.xml` `<dependency>` | Agregar libreria                        |
| `npm uninstall express`       | Quitar del `pom.xml`          | Eliminar libreria                             |
| `npm update`                  | `mvn versions:display-dependency-updates` | Actualizar dependencias       |
| `package.json`                | `pom.xml`                     | Archivo de declaracion de dependencias        |
| `node_modules/`               | `~/.m2/repository/`           | Carpeta donde se almacenan las dependencias   |
| `package-lock.json`           | `pom.xml` + `mvn dependency:resolve` | Archivo de bloqueo de versiones      |

### Equivalencias de dependencias comunes

| Proposito                     | JS/Node                       | Java/Spring                                     |
|-------------------------------|--------------------------------|-------------------------------------------------|
| Servidor web                  | `express`                      | `spring-boot-starter-web`                       |
| Base de datos                 | `mongoose`                     | `spring-boot-starter-data-jpa` + `oracle.jdbc`  |
| Autenticacion                 | `passport` + `passport-jwt`   | `spring-boot-starter-security` + `jjwt`         |
| Tiempo real                   | `socket.io`                    | `spring-boot-starter-websocket`                 |
| Validacion                    | `joi` o manual                 | `spring-boot-starter-validation`                |
| Envio de correos              | `nodemailer`                   | `spring-boot-starter-mail`                      |
| Testing                       | `jest` / `mocha`               | `spring-boot-starter-test` + JUnit              |

---

## 2. Ejecucion del proyecto

| Concepto           | Express (JS)                    | Spring Boot (Java)              |
|--------------------|----------------------------------|----------------------------------|
| Iniciar en dev     | `node --watch src/app.js` o `npm run dev` | `mvn spring-boot:run`          |
| Iniciar en prod    | `node src/app.js` o `npm start` | `java -jar target/project-1.0.0.jar` |
| Modo recarga       | `--watch` flag                  | `spring-boot-devtools` (automatico) |
| Puerto por defecto | `PORT` en .env                  | `server.port` en application.properties |
| Variables de entorno | `.env` + `dotenv`             | `application.properties`         |
| Perfiles           | `NODE_ENV`                      | `spring.profiles.active`         |

### Maven lifecycle (los comandos mas importantes)

```
mvn clean       → borra target/ (como rm -rf node_modules)
mvn compile     → compila el codigo Java a .class
mvn test        → ejecuta los tests
mvn package     → compila + test + empaqueta en .jar
mvn install     → package + copia a repositorio local
mvn deploy      → install + sube a repositorio remoto
```

---

## 3. Estructura de archivos

| Concepto                     | JS/Node/Express                    | Java/Spring Boot                     |
|------------------------------|------------------------------------|--------------------------------------|
| Entry point                  | `src/app.js`                       | `src/.../TemplateApplication.java`   |
| Rutas                        | `routes/*.js` (archivos sueltos)   | `controller/*.java` (clases anotadas)|
| Modelos de datos             | `dao/models/*.js`                  | `model/*.java`                       |
| Logica de negocio            | `services/*.js` o `repositories/*.js` | `service/*.java`                  |
| Configuracion                | `config/*.js`                      | `config/*.java` o `application.properties` |
| Middleware                   | `app.use(middleware)`              | `Filter` + `SecurityFilterChain`     |
| Pruebas                      | `*.test.js` junto al archivo       | `src/test/java/.../*Test.java`       |

---

## 4. Testing

| Concepto           | JS/Node                        | Java/Spring                                         |
|--------------------|---------------------------------|------------------------------------------------------|
| Framework          | Jest / Mocha / Chai             | JUnit 5 + Mockito + AssertJ                          |
| Test unitario      | `test("desc", () => {...})`     | `@Test void testDesc() { ... }`                      |
| Test de integracion| Supertest + Express             | `@SpringBootTest` + `TestRestTemplate`               |
| Mockear            | `jest.mock()` / sinon           | `@MockBean` / `Mockito.mock()`                       |
| Ejecutar tests     | `npm test`                      | `mvn test`                                           |
| Cobertura          | `jest --coverage`               | `mvn jacoco:report`                                  |

---

## 5. Construccion y empaquetado

| Concepto           | JS/Node                        | Java/Spring                                         |
|--------------------|---------------------------------|------------------------------------------------------|
| Bundling           | Webpack / Vite (frontend)       | Maven compila a .class (backend)                     |
| Archivo resultante | `dist/` (frontend)              | `target/project-1.0.0.jar` (JAR ejecutable)          |
| Minificacion       | Terser (automatico en Vite)     | No se minifica (es compilado, no interpretado)       |
| Variables de compilacion | `.env.production`           | `application-production.properties`                  |

---

## 6. Comandos utiles de Java/Maven

```bash
# Ver version de Java
java -version

# Ver version de Maven
mvn --version

# Compilar solo (sin tests)
mvn compile -DskipTests

# Ejecutar un test especifico
mvn test -Dtest=AuthControllerTest

# Limpiar, compilar y empaquetar sin tests
mvn clean package -DskipTests

# Ejecutar aplicacion con perfil especifico
mvn spring-boot:run -Dspring-boot.run.profiles=production

# Ver arbol de dependencias
mvn dependency:tree

# Forzar actualizacion de dependencias (como npm cache clean)
mvn dependency:purge-local-repository
```

### Comandos de Vite (frontend React)

```bash
npm run dev      # Inicia servidor de desarrollo en :5173
npm run build    # Compila TypeScript + empaqueta en dist/
npm run preview  # Sirve el build de produccion localmente
```

---

## 7. Oracle: comandos utiles

### Crear usuario en Oracle (SQL*Plus)

Conectate como administrador y ejecuta:

```sql
-- Conectar como sysdba
sqlplus sys as sysdba

-- Crear tablespace (opcional)
CREATE TABLESPACE template_data
DATAFILE 'template_data.dbf' SIZE 100M
AUTOEXTEND ON NEXT 10M MAXSIZE 500M;

-- Crear usuario
CREATE USER template_user IDENTIFIED BY tu_password
DEFAULT TABLESPACE template_data
QUOTA UNLIMITED ON template_data;

-- Dar permisos
GRANT CONNECT, RESOURCE, CREATE SEQUENCE TO template_user;
GRANT CREATE SESSION TO template_user;
```

### Verificar conexion desde la app

```bash
# Verificar que Oracle esta corriendo
lsnrctl status

# Probar conexion JDBC desde Java
# La URL en application.properties:
# spring.datasource.url=jdbc:oracle:thin:@localhost:1521:XE
# spring.datasource.username=template_user
# spring.datasource.password=tu_password
```

### Comandos SQL*Plus utiles

```sql
-- Listar tablas del usuario
SELECT table_name FROM user_tables;

-- Describir estructura de tabla
DESC COURSES;

-- Ver secuencias
SELECT sequence_name FROM user_sequences;

-- Ver datos
SELECT * FROM COURSES;
SELECT * FROM ENROLLMENTS;

-- Contar registros
SELECT COUNT(*) FROM COURSES;
```

### Diferencia clave: MongoDB vs Oracle

| Concepto            | MongoDB                          | Oracle                                    |
|---------------------|----------------------------------|-------------------------------------------|
| Conexion            | `mongodb://localhost:27017/db`   | `jdbc:oracle:thin:@localhost:1521:XE`     |
| Driver              | `mongoose`                       | `oracle.jdbc.OracleDriver`                |
| Schema              | Flexible (schemaless)            | Fijo (tablas + columnas definidas)        |
| IDs                 | `ObjectId` (String)              | `Long` generado por secuencia             |
| Migraciones         | No necesarias                    | `ddl-auto=update` o scripts SQL manuales  |
| UI                  | MongoDB Compass                  | SQL Developer / SQL*Plus                  |
