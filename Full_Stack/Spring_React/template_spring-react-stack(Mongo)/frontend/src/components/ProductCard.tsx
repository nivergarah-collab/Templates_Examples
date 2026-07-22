/*
 * components/ProductCard.tsx - Tarjeta de visualizacion de producto.
 * Muestra informacion basica del producto: titulo, descripcion,
 * precio, stock y categoria. Opcionalmente incluye boton de
 * eliminacion para administradores.
 */

import type { Product } from '../types';

interface Props {
  product: Product;
  showDelete?: boolean;
  onDelete?: (id: string) => void;
}

function ProductCard({ product, showDelete, onDelete }: Props) {
  return (
    <div className="product-card">
      <h3 className="product-card-title">{product.title}</h3>
      <p className="product-card-description">{product.description}</p>
      <div className="product-card-details">
        <span className="product-card-price">${product.price.toFixed(2)}</span>
        <span className="product-card-stock">Stock: {product.stock}</span>
      </div>
      <span className="product-card-category">{product.category}</span>
      <div className="product-card-actions">
        <button className="btn btn-primary btn-sm">Agregar al carrito</button>
        {showDelete && onDelete && (
          <button
            className="btn btn-danger btn-sm"
            onClick={() => onDelete(product.id)}
          >
            Eliminar
          </button>
        )}
      </div>
    </div>
  );
}

export default ProductCard;
