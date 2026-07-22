# Java para desarrolladores JavaScript

## Indice
1. [Introduccion](#1-introduccion)
2. [Sintaxis basica](#2-sintaxis-basica)
3. [Tipos de datos](#3-tipos-de-datos)
4. [Clases y objetos](#4-clases-y-objetos)
5. [Metodos y funciones](#5-metodos-y-funciones)
6. [Anotaciones (@)](#6-anotaciones)
7. [Interfaces y herencia](#7-interfaces-y-herencia)
8. [Manejo de errores](#8-manejo-de-errores)
9. [Importaciones y paquetes](#9-importaciones-y-paquetes)
10. [Spring Boot: el framework](#10-spring-boot-el-framework)

---

## 1. Introduccion

Java es a JavaScript lo que un martillo a un martillo hidraulico. Suenan parecido, pero funcionan muy distinto.

| Aspecto              | JavaScript                          | Java                                  |
|----------------------|-------------------------------------|---------------------------------------|
| Paradigma            | Multi-paradigma (funcional, OOP)    | Orientado a objetos (casi todo)       |
| Tipado               | Debil y dinamico                    | Fuerte y estatico                     |
| Compilacion          | Interpretado (JIT)                  | Compilado a bytecode (JVM)            |
| Archivo              | `.js`                               | `.java` (compila a `.class`)          |
| Entry point          | Cualquier archivo con `node`        | Clase con `public static void main()` |
| `null` vs `undefined`| Tiene ambos                         | Solo `null` (no existe `undefined`)   |

---

## 2. Sintaxis basica

```javascript
// JavaScript
const nombre = "Juan";
let edad = 25;
var activo = true;  // evitar var

function saludar(nombre) {
  return `Hola ${nombre}`;
}

const sumar = (a, b) => a + b;

if (edad >= 18) {
  console.log("Es mayor");
}
```

```java
// Java
public class Persona {
    public static void main(String[] args) {
        final String nombre = "Juan";  // final = const
        int edad = 25;                  // tipo explicito
        boolean activo = true;          // boolean, no Boolean

        String saludo = saludar(nombre);
        System.out.println(saludo);
    }

    // Metodo (funcion) — debe estar dentro de una clase
    public static String saludar(String nombre) {
        return "Hola " + nombre;
    }

    // No existe arrow function. Todo es public/private static/tipo
    public static int sumar(int a, int b) {
        return a + b;
    }
}
```

### Diferencias clave

| JS                      | Java                      | Explicacion                                    |
|-------------------------|---------------------------|------------------------------------------------|
| `const x = 1`           | `final int x = 1`         | `final` es como `const` (inmutable)           |
| `let x = 1`             | `int x = 1`               | En Java **siempre** declaras el tipo           |
| `function foo() {}`     | `public void foo() {}`    | Tipo de retorno explicito                      |
| `(a, b) => a + b`       | `(a, b) -> a + b`         | Lambda igual, pero con tipos                   |
| `if (x) {}`             | `if (x != 0) {}`          | No hay truthy/falsy. Solo boolean.            |
| `"Hola ${nombre}"`      | `"Hola " + nombre`        | Template strings no existen, concatenas        |
| `console.log(...)`      | `System.out.println(...)` | Consola                                        |

---

## 3. Tipos de datos

### Primitivos (vs objetos)

| JS                  | Java (primitivo)    | Java (wrapper)      | Descripcion                  |
|---------------------|---------------------|---------------------|------------------------------|
| `number` (unico)    | `int`, `long`, `float`, `double` | `Integer`, `Long`, `Float`, `Double` | Numeros |
| `string`            | `String`            | —                   | Texto (String es clase)      |
| `boolean`           | `boolean`           | `Boolean`           | true/false                   |
| `undefined`         | —                   | —                   | No existe en Java            |
| `null`              | —                   | `null` (solo objetos)| Para primitivos no existe   |

### Declaracion de variables

```java
int numero = 42;                 // primitivo
Integer numeroWrapper = 42;      // objeto (acepta null)
String texto = "Hola";           // String es objeto, no primitivo
boolean bandera = true;
final double PI = 3.1416;        // constante

// Arreglos
int[] numeros = {1, 2, 3};
String[] nombres = new String[3]; // array de 3 posiciones (null inicial)

// Listas (como arrays de JS pero tipadas)
import java.util.List;
import java.util.ArrayList;
List<String> lista = new ArrayList<>();
lista.add("Hola");
String item = lista.get(0);      // no existe [0] para List
```

---

## 4. Clases y objetos

En JS las clases son azucar sintactica sobre prototypes. En Java **todo es clase**.

```javascript
// JavaScript (class moderna)
class Usuario {
  constructor(nombre, email) {
    this.nombre = nombre;
    this.email = email;
  }

  saludar() {
    return `Hola soy ${this.nombre}`;
  }
}

const user = new Usuario("Ana", "ana@mail.com");
```

```java
// Java
public class Usuario {
    // Atributos (fields) — siempre se declaran arriba
    private String nombre;
    private String email;

    // Constructor
    public Usuario(String nombre, String email) {
        this.nombre = nombre;
        this.email = email;
    }

    // Metodo
    public String saludar() {
        return "Hola soy " + this.nombre;
    }

    // Getters y Setters (JS no los necesita, Java si)
    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }
}
```

### Visibilidad (encapsulacion)

| Modificador  | Accesible desde                    | Equivalente JS     |
|-------------|-------------------------------------|--------------------|
| `public`    | Cualquier clase                     | `this.prop`        |
| `private`   | Solo esta clase                     | `#prop` (privada)  |
| `protected` | Misma clase + subclases + mismo paquete | No existe      |
| (default)   | Solo mismo paquete                  | No existe          |

---

## 5. Metodos y funciones

```java
// Metodo que retorna algo
public String getNombreCompleto(String apellido) {
    return this.nombre + " " + apellido;
}

// Metodo void (no retorna nada)
public void imprimir() {
    System.out.println("Hola");
}

// Metodo estatico (no necesita instancia) — como funciones sueltas de JS
public static int sumar(int a, int b) {
    return a + b;
}

// Llamada: Usuario.sumar(1, 2);  // sin instanciar

// Sobrecarga (overloading) — mismo nombre, distintos parametros
public String formatear(String texto) { return texto.toUpperCase(); }
public String formatear(String texto, boolean minusculas) {
    return minusculas ? texto.toLowerCase() : texto.toUpperCase();
}
```

---

## 6. Anotaciones (@)

Las anotaciones son **el equivalente a los middleware/decorators de JS**. Son metadatos que el framework (Spring) lee para configurar comportamiento automatico.

```java
// Sin anotacion — metodo normal
public String hola() { return "Hola"; }

// Con anotacion Spring — Spring sabe que esto es un endpoint GET
@GetMapping("/saludar")
public String hola() { return "Hola"; }
```

### Anotaciones comunes en este proyecto

| Anotacion                | Equivalente en Express/JS                  | Que hace                                       |
|--------------------------|--------------------------------------------|------------------------------------------------|
| `@RestController`        | `export const router = Router()`            | Clase que contiene endpoints REST              |
| `@RequestMapping("/api")`| `app.use("/api", router)`                  | Prefijo de ruta para toda la clase             |
| `@GetMapping("/ruta")`   | `router.get("/ruta", handler)`             | Endpoint GET                                   |
| `@PostMapping("/ruta")`  | `router.post("/ruta", handler)`            | Endpoint POST                                  |
| `@RequestBody`           | `req.body`                                 | El parametro se llena con el body del request  |
| `@PathVariable`          | `req.params.id`                            | El parametro se llena con un segmento de la URL|
| `@RequestParam`          | `req.query.page`                           | El parametro se llena con query string         |
| `@Service`               | Clase Service exportada (sin anotacion)    | Marca una clase como servicio (inyeccion)      |
| `@Repository`            | DAO class exportada                        | Marca una clase como repositorio (BD)          |
| `@Autowired`             | `import` manual (new Service())            | Inyecta automaticamente una dependencia        |
| `@PreAuthorize`          | `authorize("admin")` middleware             | Restringe acceso por rol                       |
| `@CrossOrigin`           | `cors()` middleware                        | Permite CORS                                   |

---

## 7. Interfaces y herencia

```java
// Interface — define un CONTRATO (como PropTypes o type interface en TS)
public interface RepositorioBase<T> {
    T guardar(T entidad);
    T buscarPorId(String id);
    void eliminar(String id);
}

// Clase que IMPLEMENTA la interface
@Service
public class ProductService implements RepositorioBase<Producto> {
    @Override
    public Producto guardar(Producto p) { ... }
    @Override
    public Producto buscarPorId(String id) { ... }
    @Override
    public void eliminar(String id) { ... }
}

// Herencia
public class Animal {
    public void hacerSonido() { System.out.println("..."); }
}

public class Perro extends Animal {
    @Override
    public void hacerSonido() { System.out.println("Guau"); }
}
```

### Interface vs Clase abstracta

| Interface                    | Clase abstracta                    |
|------------------------------|-------------------------------------|
| Solo metodos sin cuerpo      | Puede tener metodos con cuerpo      |
| `implements`                 | `extends`                           |
| Una clase puede implementar VARIAS interfaces | Solo puede extender UNA clase |

---

## 8. Manejo de errores

```java
// JS: try { ... } catch (err) { next(err); }

// Java: try-catch-finally + throws
public Producto buscarProducto(String id) {
    try {
        Producto p = repository.findById(id);
        if (p == null) {
            throw new RuntimeException("Producto no encontrado");
        }
        return p;
    } catch (Exception e) {
        // Loggear y relanzar o manejar
        throw new RuntimeException("Error al buscar producto: " + e.getMessage());
    }
}

// En Spring Boot, se usa @ExceptionHandler o @ControllerAdvice
// para manejo global (equivalente a error.middleware.js)
@ControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<?> handleRuntime(RuntimeException e) {
        return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
    }
}
```

---

## 9. Importaciones y paquetes

```java
// JS: import { algo } from "./ruta/archivo.js";
// JS: import express from "express";

// Java: import com.paquete.Clase;
package com.template.project.service;  // define el paquete (carpeta)

import com.template.project.model.User;  // importa una clase especifica
import com.template.project.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import java.util.List;                    // importa List del JDK
```

**Convencion de nombres de paquetes:**
```
com.template.project          → src/main/java/com/template/project/
com.template.project.service  → src/main/java/com/template/project/service/
com.template.project.model    → src/main/java/com/template/project/model/
```

---

## 10. Spring Boot: el framework

Spring Boot es **el equivalente a Express + Mongoose + Passport + Nodemailer + Socket.IO, todo en uno**. No es parte de Java, es un framework que corre SOBRE Java.

### Lo que Spring Boot hace por ti

| Problema                | Sin Spring Boot (Java puro)     | Con Spring Boot                     |
|-------------------------|----------------------------------|--------------------------------------|
| Servidor HTTP           | Crear ServerSocket manualmente   | Solo anotar @RestController          |
| Base de datos           | JDBC + SQL + conexiones          | Solo extender MongoRepository        |
| Inyeccion de dependencias | Instanciar todo manualmente    | Usar @Autowired                      |
| Configuracion           | Leer properties a mano          | `application.properties` automatico  |
| Seguridad               | Filtros manuales                 | Spring Security + @PreAuthorize      |
| Testing                 | Todo manual                      | @SpringBootTest + Mockito            |

### El mantra de Spring Boot

> **"Convention over Configuration"** — Si sigues las convenciones de Spring (nombres de carpetas, anotaciones, estructura), Spring configura todo automaticamente. Solo escribes la logica de negocio.

**Analogia con Express:** En Express cada pieza la eliges tu (express, mongoose, passport, etc) y las conectas manualmente en app.js. Spring Boot te da todo integrado y solo tienes que anotar tus clases.
