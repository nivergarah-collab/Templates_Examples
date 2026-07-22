/**
 * productRepository.js — Repositorio de productos
 *
 * Proposito:
 *   Capa intermedia entre el DAO y el controlador. Aqui vive la logica
 *   de negocio de productos: sanitizacion, validacion de campos requeridos,
 *   paginacion con filtros y ordenamiento, y operaciones atomicas de stock.
 *
 * Uso esperado:
 *   - Controladores llaman a metodos del repositorio.
 *   - El repositorio llama al DAO (productManager).
 *
 * Metodos disponibles:
 *   - getAllProducts(params)  -> paginado con filtros (category, status, sort)
 *   - getProductByID(pid)     -> producto individual
 *   - createProduct(input)    -> sanitiza, valida required, crea
 *   - updateProduct(pid, input) -> sanitiza parcial, actualiza
 *   - deleteProduct(pid)      -> elimina por ID
 *   - reserveStock(pid, qty)  -> descuenta stock atomicamente (stock >= qty)
 *   - restoreStock(pid, qty)  -> repone stock atomicamente
 *
 * Personalizacion:
 *   - Agrega metodos de busqueda por texto, filtros combinados, etc.
 *   - Los metodos de stock son utiles para procesos de compra.
 */

import { productManager } from "../dao/productManager.js";

class ProductRepository {
  async getAllProducts(params = {}) {
    const { limit = 10, page = 1, sort, category, status } = params;

    const filter = {};
    if (category) filter.category = category;
    if (status !== undefined) filter.status = status;

    const sortOption = {};
    if (sort === "asc") sortOption.price = 1;
    else if (sort === "desc") sortOption.price = -1;

    const result = await productManager.model.paginate(filter, {
      limit: Math.min(parseInt(limit, 10) || 10, 100),
      page: parseInt(page, 10) || 1,
      sort: sortOption,
      lean: true,
    });

    return {
      docs: result.docs,
      totalDocs: result.totalDocs,
      limit: result.limit,
      page: result.page,
      totalPages: result.totalPages,
      hasPrevPage: result.hasPrevPage,
      hasNextPage: result.hasNextPage,
      prevPage: result.prevPage,
      nextPage: result.nextPage,
    };
  }

  async getProductByID(pid) {
    return productManager.getOne({ _id: pid });
  }

  async createProduct(input) {
    const required = ["title", "description", "code", "price", "stock", "category"];
    for (const field of required) {
      if (input[field] === undefined || input[field] === null || input[field] === "") {
        throw new Error(`El campo ${field} es obligatorio`);
      }
    }

    const data = {
      title: input.title.trim(),
      description: input.description.trim(),
      code: input.code.trim(),
      price: Number(input.price),
      stock: Number(input.stock),
      category: input.category.trim(),
      thumbnails: Array.isArray(input.thumbnails) ? input.thumbnails : [],
      status: input.status !== undefined ? input.status : true,
    };

    if (data.price < 0) throw new Error("El precio no puede ser negativo");
    if (data.stock < 0) throw new Error("El stock no puede ser negativo");

    return productManager.create(data);
  }

  async updateProduct(pid, input) {
    const data = {};
    if (input.title !== undefined) data.title = input.title.trim();
    if (input.description !== undefined) data.description = input.description.trim();
    if (input.code !== undefined) data.code = input.code.trim();
    if (input.price !== undefined) {
      data.price = Number(input.price);
      if (data.price < 0) throw new Error("El precio no puede ser negativo");
    }
    if (input.stock !== undefined) {
      data.stock = Number(input.stock);
      if (data.stock < 0) throw new Error("El stock no puede ser negativo");
    }
    if (input.category !== undefined) data.category = input.category.trim();
    if (input.thumbnails !== undefined) data.thumbnails = input.thumbnails;
    if (input.status !== undefined) data.status = input.status;

    return productManager.update({ _id: pid }, data);
  }

  async deleteProduct(pid) {
    return productManager.delete({ _id: pid });
  }

  async reserveStock(pid, quantity) {
    const result = await productManager.model.findOneAndUpdate(
      { _id: pid, stock: { $gte: quantity } },
      { $inc: { stock: -quantity } },
      { new: true }
    );
    return result;
  }

  async restoreStock(pid, quantity) {
    return productManager.model.findOneAndUpdate(
      { _id: pid },
      { $inc: { stock: quantity } },
      { new: true }
    );
  }
}

export const productRepository = new ProductRepository();
