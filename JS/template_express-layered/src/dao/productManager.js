/**
 * productManager.js — DAO especifico para productos
 *
 * Proposito:
 *   Extiende MongoDAO con el modelo de producto. Toda la logica de negocio
 *   vive en el repositorio. Este DAO solo agrega el binding del modelo.
 *
 * Uso esperado:
 *   - Solo el repositorio (productRepository.js) importa este manager.
 *
 * Personalizacion:
 *   - Si necesitas una consulta especial de productos (ej. busqueda por texto),
 *     agrega el metodo aqui y usalo desde el repositorio.
 */

import { MongoDAO } from "./mongoDAO.js";
import productModel from "./models/productModel.js";

class ProductManager extends MongoDAO {
  constructor() {
    super(productModel);
  }
}

export const productManager = new ProductManager();
