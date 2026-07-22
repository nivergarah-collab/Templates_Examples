/**
 * productRouter.js — Rutas de productos
 *
 * Proposito:
 *   Define los endpoints para el CRUD de productos. Las rutas de lectura
 *   son publicas; las de escritura requieren autenticacion y rol admin.
 *
 * Endpoints:
 *   GET    /api/products           -> listar productos (publico, paginado)
 *   GET    /api/products/:pid      -> obtener producto por ID (publico)
 *   POST   /api/products           -> crear producto (admin + multer)
 *   PUT    /api/products/:pid      -> actualizar producto (admin + multer)
 *   DELETE /api/products/:pid      -> eliminar producto (admin)
 *
 * Personalizacion:
 *   - Si no necesitas multer, elimina uploader de las rutas POST y PUT.
 *   - Cambia los middlewares de auth si requieres otros roles.
 */

import { Router } from "express";
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";
import { authenticateCurrent, authorize } from "../middlewares/auth.middleware.js";
import { uploader } from "../utils/multerUtil.js";

const router = Router();

router.get("/", getProducts);
router.get("/:pid", getProduct);
router.post("/", authenticateCurrent, authorize("admin"), uploader.array("thumbnails"), createProduct);
router.put("/:pid", authenticateCurrent, authorize("admin"), uploader.array("thumbnails"), updateProduct);
router.delete("/:pid", authenticateCurrent, authorize("admin"), deleteProduct);

export default router;
