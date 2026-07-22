# Utilitarios — Herramientas transversales

## Indice

1. [asyncHandler.js](#1-asynchandlerjs)
2. [constantsUtil.js](#2-constantsutiljs)
3. [multerUtil.js](#3-multerutiljs)

---

## 1. asyncHandler.js

**Proposito:** Elimina la necesidad de try-catch en cada controlador asincrono.

### Sin asyncHandler:

```js
export const getUsers = async (req, res, next) => {
  try {
    const users = await userService.getAll();
    res.json(users);
  } catch (err) {
    next(err);
  }
};
```

### Con asyncHandler:

```js
export const getUsers = asyncHandler(async (req, res) => {
  const users = await userService.getAll();
  res.json(users);
});
```

Si ocurre un error dentro del async/await, `asyncHandler` lo captura automaticamente y lo pasa a `next(err)`.

---

## 2. constantsUtil.js

**Proposito:** Proporciona `__dirname` y `__filename` en proyectos ES module.

### Por que es necesario?

En CommonJS (`require`), Node.js provee `__dirname` y `__filename` globalmente. En ES modules (`import`), estas variables no existen. Este archivo las recrea.

```js
import { __dirname } from "src/utils/constantsUtil.js";
```

Se usa principalmente en:

- `app.js`: para definir las rutas de static files y views.
- `multerUtil.js`: para definir el directorio de destino de subida.

---

## 3. multerUtil.js

**Proposito:** Configurar la subida de archivos al servidor.

### Configuracion actual

| Aspecto        | Valor                               |
|----------------|-------------------------------------|
| Destino        | `public/img/`                       |
| Nombramiento   | `{timestamp}-{random}.{ext}`        |
| Tipos permitidos | JPEG, PNG, WebP                   |
| Tamano maximo  | 5 MB                                |

### Uso en rutas

```js
import { uploader } from "src/utils/multerUtil.js";

// Un solo archivo
router.post("/upload", uploader.single("thumbnail"), controller);

// Multiples archivos
router.post("/upload", uploader.array("thumbnails", 5), controller);
```

### Notas

- Los nombres unicos evitan colisiones y sobrescritura.
- El filtro de tipo y tamano se aplica antes de guardar el archivo.
- Si el archivo no cumple, Multer lo rechaza con un error que puede capturar `errorHandler`.
- El directorio `public/img/` tiene un `.gitkeep` para que git no lo ignore, y el contenido real esta en `.gitignore`.
