/**
 * constantsUtil.js — Polyfill para __dirname en ES modules
 *
 * Proposito:
 *   En ES modules (type: "module" en package.json), __dirname no esta
 *   disponible. Este archivo lo recrea usando import.meta.url.
 *
 * Uso esperado:
 *   import { __dirname } from "src/utils/constantsUtil.js";
 *   const path = `${__dirname}/../views`;
 *
 * Personalizacion:
 *   - No requiere modificacion.
 */

import { fileURLToPath } from "url";
import { dirname } from "path";

export const __filename = fileURLToPath(import.meta.url);
export const __dirname = dirname(__filename);
