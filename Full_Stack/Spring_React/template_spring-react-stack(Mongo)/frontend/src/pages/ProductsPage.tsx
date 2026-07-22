/*
 * pages/ProductsPage.tsx - Pagina de listado de productos.
 * Obtiene productos paginados desde la API, permite filtrar
 * por categoria y ordenar por precio. Cada producto se muestra
 * como una tarjeta ProductCard con opcion de agregar al carrito.
 */

import { useState, useEffect } from 'react';
import { getProducts, type GetProductsParams } from '../services/productService';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';
import type { Product } from '../types';

function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasPrevPage, setHasPrevPage] = useState(false);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchProducts = async (params?: GetProductsParams) => {
    setLoading(true);
    try {
      const data = await getProducts({ page, limit: 6, category, sort: sort || undefined, ...params });
      setProducts(data.docs);
      setTotalPages(data.totalPages);
      setHasPrevPage(data.hasPrevPage);
      setHasNextPage(data.hasNextPage);
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [page, category, sort]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCategory(e.target.value);
    setPage(1);
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSort(e.target.value);
    setPage(1);
  };

  return (
    <div className="products-page">
      <h1>Productos</h1>
      <div className="products-filters">
        <div className="filter-group">
          <label htmlFor="category">Categoria:</label>
          <select id="category" value={category} onChange={handleCategoryChange}>
            <option value="">Todas</option>
            <option value="electronica">Electronica</option>
            <option value="ropa">Ropa</option>
            <option value="hogar">Hogar</option>
            <option value="deportes">Deportes</option>
            <option value="libros">Libros</option>
          </select>
        </div>
        <div className="filter-group">
          <label htmlFor="sort">Ordenar por precio:</label>
          <select id="sort" value={sort} onChange={handleSortChange}>
            <option value="">Sin orden</option>
            <option value="asc">Menor precio</option>
            <option value="desc">Mayor precio</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading">Cargando productos...</div>
      ) : products.length === 0 ? (
        <div className="empty-state">No hay productos disponibles.</div>
      ) : (
        <>
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <Pagination
            page={page}
            totalPages={totalPages}
            hasPrevPage={hasPrevPage}
            hasNextPage={hasNextPage}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </div>
  );
}

export default ProductsPage;
