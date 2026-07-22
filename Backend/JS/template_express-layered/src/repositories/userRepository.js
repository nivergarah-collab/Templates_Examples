/**
 * userRepository.js — Repositorio de usuarios
 *
 * Proposito:
 *   Capa intermedia entre el DAO y el controlador/servicio. Aqui vive la
 *   logica de negocio relacionada con usuarios: normalizacion de datos,
 *   validaciones de unicidad, inclusion de campos sensibles cuando se
 *   requieren (como password para autenticacion).
 *
 * Uso esperado:
 *   - Controladores y servicios llaman a metodos del repositorio.
 *   - El repositorio llama al DAO.
 *   - Ningun controlador importa el DAO directamente.
 *
 * Metodos disponibles:
 *   - getUserByEmail(email)       -> busca por email, incluye password
 *   - getUserByID(id, includePwd) -> busca por ID, opcionalmente incluye password
 *   - createUser(userData)        -> crea usuario con email normalizado
 *   - updateUser(id, data)        -> actualiza campos de usuario
 *   - deleteUser(id)              -> elimina usuario
 *   - getAllUsers()               -> lista todos los usuarios (sin password)
 *
 * Personalizacion:
 *   - Agrega metodos como getUserByCart(cartId), findOrCreate(profile), etc.
 *   - Si necesitas logica transaccional, el repositorio es el lugar indicado.
 */

import { userManager } from "../dao/userManager.js";

class UserRepository {
  async getUserByEmail(email) {
    return userManager.getOne(
      { email: email.toLowerCase().trim() },
      { select: "+password" }
    );
  }

  async getUserByID(id, includePassword = false) {
    const options = { populate: "cart" };
    if (includePassword) options.select = "+password";
    return userManager.getOne({ _id: id }, options);
  }

  async createUser(userData) {
    const data = { ...userData, email: userData.email.toLowerCase().trim() };
    return userManager.create(data);
  }

  async updateUser(id, data) {
    return userManager.update({ _id: id }, data);
  }

  async deleteUser(id) {
    return userManager.delete({ _id: id });
  }

  async getAllUsers() {
    return userManager.getAll({}, { select: "-password" });
  }
}

export const userRepository = new UserRepository();
