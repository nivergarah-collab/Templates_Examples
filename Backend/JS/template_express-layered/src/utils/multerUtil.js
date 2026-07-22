/**
 * multerUtil.js — Configuracion de subida de archivos (Multer)
 *
 * Proposito:
 *   Configura Multer para recibir archivos en las rutas que lo requieran.
 *   Almacena las imagenes en public/img/ con nombres unicos y valida
 *   tipo y tamano.
 *
 * Uso esperado:
 *   import { uploader } from "src/utils/multerUtil.js";
 *   router.post("/ruta", uploader.array("thumbnails"), controller);
 *
 * Personalizacion:
 *   - Cambia el directorio de destino modificando destination.
 *   - Agrega tipos de archivo permitidos en fileFilter.
 *   - Ajusta limits.fileSize si necesitas archivos mas grandes.
 */

import multer from "multer";
import { __dirname } from "./constantsUtil.js";

const storage = multer.diskStorage({
  destination: `${__dirname}/../../public/img`,
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = file.originalname.split(".").pop();
    cb(null, `${unique}.${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Formato de archivo no permitido. Solo JPEG, PNG y WebP"), false);
  }
};

export const uploader = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});
