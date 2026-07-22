/**
 * asyncHandler.js — Wrapper para controladores asincronos
 *
 * Proposito:
 *   Evita tener que envolver cada controlador asincrono en un try-catch.
 *   Captura cualquier error lanzado en un async/await y lo pasa a next()
 *   para que el errorHandler central lo maneje.
 *
 * Uso esperado:
 *   import { asyncHandler } from "src/utils/asyncHandler.js";
 *   router.get("/ruta", asyncHandler(async (req, res) => { ... }));
 *
 * Personalizacion:
 *   - No requiere modificacion. Es generico.
 */

export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
