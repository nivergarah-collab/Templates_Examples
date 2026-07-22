/**
 * userManager.js — DAO especifico para usuarios
 *
 * Proposito:
 *   Extiende MongoDAO con el modelo de usuario. No agrega metodos propios
 *   porque toda la logica de negocio (validacion, normalizacion) vive en
 *   el repositorio. Si se necesitara una consulta muy especifica que no
 *   cubra MongoDAO, se agrega aqui como metodo propio.
 *
 * Uso esperado:
 *   - Solo el repositorio (userRepository.js) importa este manager.
 *   - Ningun controlador ni servicio importa el DAO directamente.
 *
 * Personalizacion:
 *   - Si agregas una consulta especial (ej. getUserByRole), crea el metodo
 *     aqui y usalo desde el repositorio.
 */

import { MongoDAO } from "./mongoDAO.js";
import userModel from "./models/userModel.js";

class UserManager extends MongoDAO {
  constructor() {
    super(userModel);
  }
}

export const userManager = new UserManager();
