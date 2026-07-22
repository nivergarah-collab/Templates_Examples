/**
 * productModel.js — Esquema Mongoose para productos
 *
 * Proposito:
 *   Define la estructura y validacion de los documentos de producto en MongoDB.
 *   Incluye mongoose-paginate-v2 para paginacion nativa en consultas.
 *
 * Campos:
 *   - title, description, code (unico), price, stock, category, thumbnails, status
 *   - Todos obligatorios excepto thumbnails y status (default true).
 *
 * Personalizacion:
 *   - Agrega campos segun el dominio (color, size, brand, etc.).
 *   - status permite soft-delete (false en vez de eliminar).
 *   - code unique se usa como SKU referencial.
 */

import mongoose from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "El titulo es obligatorio"], index: true },
    description: { type: String, required: [true, "La descripcion es obligatoria"] },
    code: {
      type: String,
      required: [true, "El codigo es obligatorio"],
      unique: true,
      trim: true,
    },
    price: { type: Number, required: true, min: [0, "El precio no puede ser negativo"] },
    stock: { type: Number, required: true, min: [0, "El stock no puede ser negativo"] },
    category: { type: String, required: [true, "La categoria es obligatoria"], index: true },
    thumbnails: { type: [String], default: [] },
    status: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.plugin(mongoosePaginate);

const productModel = mongoose.model("products", productSchema);
export default productModel;
