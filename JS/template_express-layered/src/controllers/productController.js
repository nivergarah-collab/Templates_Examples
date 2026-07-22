/**
 * productController.js — Controlador de productos
 *
 * Proposito:
 *   Maneja las operaciones CRUD de productos. Expone metodos para listar
 *   (con paginacion y filtros), obtener uno, crear, actualizar y eliminar.
 *
 * Metodos disponibles:
 *   - getProducts      -> GET /api/products (publico, paginado)
 *   - getProduct       -> GET /api/products/:pid (publico)
 *   - createProduct    -> POST /api/products (admin, con multer)
 *   - updateProduct    -> PUT /api/products/:pid (admin, con multer)
 *   - deleteProduct    -> DELETE /api/products/:pid (admin)
 *
 * Personalizacion:
 *   - Agrega filtros adicionales (rango de precio, fecha, etc.).
 *   - Si no necesitas subida de archivos, elimina el middleware uploader.
 */

import { productRepository } from "../repositories/productRepository.js";
import { ProductDTO } from "../dto/productDTO.js";

export const getProducts = async (req, res, next) => {
  try {
    const { limit, page, sort, category, status } = req.query;
    const result = await productRepository.getAllProducts({ limit, page, sort, category, status });
    const docs = result.docs.map((p) => new ProductDTO(p));

    res.json({
      status: "success",
      payload: docs,
      totalPages: result.totalPages,
      prevPage: result.prevPage,
      nextPage: result.nextPage,
      page: result.page,
      hasPrevPage: result.hasPrevPage,
      hasNextPage: result.hasNextPage,
    });
  } catch (err) {
    next(err);
  }
};

export const getProduct = async (req, res, next) => {
  try {
    const product = await productRepository.getProductByID(req.params.pid);
    if (!product) {
      return res.status(404).json({ status: "error", message: "Producto no encontrado" });
    }
    res.json({ status: "success", payload: new ProductDTO(product) });
  } catch (err) {
    next(err);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const files = req.files || [];
    const thumbnails = files.map((f) => f.filename);
    const product = await productRepository.createProduct({ ...req.body, thumbnails });
    res.status(201).json({ status: "success", payload: new ProductDTO(product) });
  } catch (err) {
    next(err);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const files = req.files || [];
    if (files.length > 0) {
      req.body.thumbnails = files.map((f) => f.filename);
    }
    const product = await productRepository.updateProduct(req.params.pid, req.body);
    if (!product) {
      return res.status(404).json({ status: "error", message: "Producto no encontrado" });
    }
    res.json({ status: "success", payload: new ProductDTO(product) });
  } catch (err) {
    next(err);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await productRepository.deleteProduct(req.params.pid);
    if (!product) {
      return res.status(404).json({ status: "error", message: "Producto no encontrado" });
    }
    res.json({ status: "success", message: "Producto eliminado" });
  } catch (err) {
    next(err);
  }
};
