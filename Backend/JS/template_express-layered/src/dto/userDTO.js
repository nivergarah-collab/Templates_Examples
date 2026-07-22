/**
 * userDTO.js — Data Transfer Object para usuarios
 *
 * Proposito:
 *   Transforma el documento de usuario de MongoDB en un objeto seguro
 *   para enviar al cliente. Garantiza que nunca se exponga la password
 *   ni campos internos de Mongoose.
 *
 * Uso esperado:
 *   - Se invoca en el controlador antes de responder al cliente.
 *   - Ej: res.json({ payload: new UserDTO(req.user) });
 *
 * Personalizacion:
 *   - Agrega o quita campos segun lo que necesite el frontend.
 *   - No incluir campos sensibles (password, tokens, etc.).
 */

export class UserDTO {
  constructor(user) {
    this.id = user._id?.toString() || user.id;
    this.first_name = user.first_name;
    this.last_name = user.last_name;
    this.full_name = `${user.first_name} ${user.last_name}`;
    this.email = user.email;
    this.age = user.age;
    this.role = user.role;
    this.cart = user.cart?.toString() || user.cart || null;
  }
}
