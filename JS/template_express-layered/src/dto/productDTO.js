/**
 * productDTO.js — Data Transfer Object para productos
 *
 * Proposito:
 *   Transforma el documento de producto de MongoDB en un objeto limpio
 *   para enviar al cliente. Normaliza tipos y asegura campos consistentes.
 *
 * Uso esperado:
 *   - Se invoca en el controlador antes de responder al cliente.
 *   - Ej: res.json({ payload: products.map(p => new ProductDTO(p)) });
 *
 * Personalizacion:
 *   - Agrega campos calculados (con IVA, descuento, etc.).
 *   - No incluir campos internos de Mongoose.
 */

export class ProductDTO {
  constructor(product) {
    this.id = product._id?.toString() || product.id;
    this.title = product.title;
    this.description = product.description;
    this.code = product.code;
    this.price = Number(product.price);
    this.stock = Number(product.stock);
    this.category = product.category;
    this.thumbnails = Array.isArray(product.thumbnails) ? product.thumbnails : [];
    this.status = product.status;
  }
}
