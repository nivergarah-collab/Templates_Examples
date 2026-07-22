/**
 * userModel.js — Esquema Mongoose para usuarios
 *
 * Proposito:
 *   Define la estructura y validacion de los documentos de usuario en MongoDB.
 *   Cada campo incluye su tipo, restricciones y mensajes de error.
 *
 * Datos sensibles:
 *   - password tiene { select: false } para que no se incluya en queries
 *     a menos que se pida explicitamente con .select("+password").
 *   - El email se almacena en lowercase y sin espacios para evitar duplicados.
 *
 * Personalizacion:
 *   - Agrega campos segun necesidad (phone, avatar, etc.).
 *   - Si agregas roles, actualiza el enum de role.
 *   - Pre- hooks (ej. hasheo automatico) van antes de exportar el modelo.
 */

import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    first_name: { type: String, required: [true, "El nombre es obligatorio"] },
    last_name: { type: String, required: [true, "El apellido es obligatorio"] },
    email: {
      type: String,
      required: [true, "El email es obligatorio"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    age: { type: Number, required: true, min: [0, "La edad no puede ser negativa"] },
    password: { type: String, required: true, select: false },
    cart: { type: mongoose.Schema.Types.ObjectId, ref: "carts" },
    role: { type: String, enum: ["user", "admin"], default: "user" },
  },
  { timestamps: true }
);

const userModel = mongoose.model("users", userSchema);
export default userModel;
