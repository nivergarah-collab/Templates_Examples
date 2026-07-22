/*
 * pages/RealTimeProductsPage.tsx - Panel de administracion en tiempo real.
 * Solo accesible para usuarios ADMIN. Carga productos via API REST
 * y mantiene la lista sincronizada via WebSocket. Permite crear y
 * eliminar productos en tiempo real usando el hook useSocket.
 */

import { useState, useEffect } from 'react';
import { getProducts } from '../services/productService';
import { useSocket } from '../hooks/useSocket';
import ProductCard from '../components/ProductCard';
import type { Product } from '../types';

function RealTimeProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [code, setCode] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [category, setCategory] = useState('');
  const [formError, setFormError] = useState('');
  const socket = useSocket();

  const fetchProducts = async () => {
    try {
      const data = await getProducts({ limit: 100 });
      setProducts(data.docs);
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    socket.onProductUpdate((product: Product) => {
      setProducts((prev) => {
        const exists = prev.find((p) => p.id === product.id);
        if (exists) {
          return prev.map((p) => (p.id === product.id ? product : p));
        }
        return [product, ...prev];
      });
    });

    socket.onProductDeleted((id: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    });
  }, [socket]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!title || !description || !code || !price || !stock || !category) {
      setFormError('Todos los campos son obligatorios');
      return;
    }

    socket.emitCreateProduct({
      title,
      description,
      code,
      price: Number(price),
      stock: Number(stock),
      category,
    });

    setTitle('');
    setDescription('');
    setCode('');
    setPrice('');
    setStock('');
    setCategory('');
  };

  const handleDelete = (id: string) => {
    socket.emitDeleteProduct(id);
  };

  if (loading) {
    return <div className="loading">Cargando productos...</div>;
  }

  return (
    <div className="realtime-page">
      <h1>Panel de Tiempo Real</h1>
      <div className="socket-status">
        Estado: {socket.isConnected ? (
          <span className="status-connected">Conectado</span>
        ) : (
          <span className="status-disconnected">Desconectado</span>
        )}
      </div>

      <div className="realtime-layout">
        <div className="realtime-form">
          <h2>Crear Producto</h2>
          {formError && <div className="alert alert-error">{formError}</div>}
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label htmlFor="rt-title">Titulo</label>
              <input id="rt-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="form-group">
              <label htmlFor="rt-description">Descripcion</label>
              <textarea id="rt-description" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="form-group">
              <label htmlFor="rt-code">Codigo</label>
              <input id="rt-code" type="text" value={code} onChange={(e) => setCode(e.target.value)} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="rt-price">Precio</label>
                <input id="rt-price" type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} />
              </div>
              <div className="form-group">
                <label htmlFor="rt-stock">Stock</label>
                <input id="rt-stock" type="number" value={stock} onChange={(e) => setStock(e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="rt-category">Categoria</label>
              <select id="rt-category" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">Seleccionar...</option>
                <option value="electronica">Electronica</option>
                <option value="ropa">Ropa</option>
                <option value="hogar">Hogar</option>
                <option value="deportes">Deportes</option>
                <option value="libros">Libros</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary btn-block">
              Crear Producto
            </button>
          </form>
        </div>

        <div className="realtime-list">
          <h2>Productos ({products.length})</h2>
          {products.length === 0 ? (
            <div className="empty-state">No hay productos.</div>
          ) : (
            <div className="product-grid">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  showDelete
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default RealTimeProductsPage;
