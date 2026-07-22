# Codigo comentado

Esta carpeta contiene copias de archivos clave del proyecto, **altamente comentados** para estudiar como funcionan. 

Cada archivo `.commented.java` o `.commented.tsx` es una copia del original con comentarios
extensos linea por linea que explican:

- Que hace cada bloque
- Por que se usa esa anotacion/sintaxis
- Cual es su equivalente en JavaScript/Express
- Cual es el flujo de datos

Para usarlos:
1. Lee el archivo comentado primero
2. Luego abre el archivo real en `backend/` o `frontend/` para verlo sin comentarios
3. Compara ambos para fijar conceptos

Los archivos incluidos son:
- `AuthController.commented.java` — Controlador de autenticacion completo
- `Course.commented.java` — Entidad JPA (mapeo a tabla Oracle)
- `CourseRepository.commented.java` — Repositorio JPA (acceso a BD)
- `CourseService.commented.java` — Servicio de cursos con CRUD completo
- `CourseController.commented.java` — Controlador REST de cursos
- `Enrollment.commented.java` — Entidad con @ManyToOne (relaciones JPA)
