/**
 * mongoDAO.js — Clase base generica para acceso a datos MongoDB
 *
 * Proposito:
 *   Proporciona una interfaz generica CRUD sobre Mongoose que cualquier
 *   DAO especifico puede extender. Esto evita repetir codigo y centraliza
 *   la logica de consulta (paginacion, poblado, seleccion, etc.).
 *
 * Uso esperado:
 *   Cada DAO especifico (userManager.js, productManager.js, etc.) debe:
 *     1. Importar esta clase.
 *     2. Importar su modelo Mongoose.
 *     3. Extender MongoDAO y pasar el modelo al constructor.
 *
 *   Ejemplo:
 *     import { MongoDAO } from "src/dao/mongoDAO.js";
 *     import productModel from "src/dao/models/productModel.js";
 *     class ProductDAO extends MongoDAO {
 *       constructor() { super(productModel); }
 *     }
 *     export const productDAO = new ProductDAO();
 *
 * Metodos disponibles:
 *   - getAll(filter, options)  -> { documents, total }  (con paginacion)
 *   - getOne(filter, options) -> documento | null
 *   - create(data)            -> documento creado
 *   - update(filter, data)    -> documento actualizado | null
 *   - delete(filter)          -> documento eliminado | null
 *
 * Personalizacion:
 *   - Sobreescribe metodos en la subclase para agregar validacion pre/post.
 *   - getAll acepta options: populate, select, sort, skip, limit, lean, withCount.
 */

export class MongoDAO {
  constructor(model) {
    this.model = model;
  }

  async getAll(filter = {}, options = {}) {
    const {
      populate,
      select,
      sort,
      skip = 0,
      limit = 50,
      lean = true,
      withCount = true,
    } = options;

    let query = this.model.find(filter);

    if (populate) query = query.populate(populate);
    if (select) query = query.select(select);
    if (sort) query = query.sort(sort);
    if (skip) query = query.skip(skip);
    if (limit) query = query.limit(limit);
    if (lean) query = query.lean();

    if (withCount) {
      const [documents, total] = await Promise.all([
        query.exec(),
        this.model.countDocuments(filter),
      ]);
      return { documents, total };
    }

    return { documents: await query.exec() };
  }

  async getOne(filter = {}, options = {}) {
    const { populate, select, lean = true } = options;

    let query = this.model.findOne(filter);

    if (populate) query = query.populate(populate);
    if (select) query = query.select(select);
    if (lean) query = query.lean();

    return query.exec();
  }

  async create(data) {
    return this.model.create(data);
  }

  async update(filter, data) {
    return this.model
      .findOneAndUpdate(filter, data, { new: true, runValidators: true })
      .lean();
  }

  async delete(filter) {
    return this.model.findOneAndDelete(filter).lean();
  }
}
