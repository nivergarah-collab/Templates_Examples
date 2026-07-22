/*
  ProductService.java
  ---
  Servicio de logica de negocio para productos.
  - CRUD completo con paginacion y filtros
  - reserveStock / restoreStock: operaciones atomicas de stock
    usando MongoTemplate.updateFirst con condiciones.
  - createProduct: construye un Product desde ProductDTO.
  Equivalente al ProductService del template Express.
*/

package com.template.project.service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;

import com.mongodb.client.result.UpdateResult;
import com.template.project.dto.ProductDTO;
import com.template.project.model.Product;
import com.template.project.repository.ProductRepository;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final MongoTemplate mongoTemplate;

    public ProductService(ProductRepository productRepository, MongoTemplate mongoTemplate) {
        this.productRepository = productRepository;
        this.mongoTemplate = mongoTemplate;
    }

    public Page<ProductDTO> getAllProducts(int page, int size, String sort, String category) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sort != null ? sort : "title"));

        Page<Product> products;
        if (category != null && !category.isEmpty()) {
            products = productRepository.findByCategory(category, pageable);
        } else {
            products = productRepository.findAll(pageable);
        }

        return products.map(ProductDTO::new);
    }

    public ProductDTO getProductById(String id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado"));
        return new ProductDTO(product);
    }

    public ProductDTO createProduct(ProductDTO data) {
        if (data.getTitle() == null || data.getTitle().isEmpty()) {
            throw new IllegalArgumentException("El titulo es obligatorio");
        }
        if (data.getCode() == null || data.getCode().isEmpty()) {
            throw new IllegalArgumentException("El codigo es obligatorio");
        }

        Product product = new Product();
        product.setTitle(data.getTitle());
        product.setDescription(data.getDescription());
        product.setCode(data.getCode());
        product.setPrice(data.getPrice());
        product.setStock(data.getStock());
        product.setCategory(data.getCategory());
        product.setThumbnails(data.getThumbnails() != null ? data.getThumbnails() : List.of());
        product.setStatus(true);

        Product saved = productRepository.save(product);
        return new ProductDTO(saved);
    }

    public ProductDTO updateProduct(String id, ProductDTO data) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado"));

        if (data.getTitle() != null) {
            product.setTitle(data.getTitle());
        }
        if (data.getDescription() != null) {
            product.setDescription(data.getDescription());
        }
        if (data.getCode() != null) {
            product.setCode(data.getCode());
        }
        if (data.getPrice() > 0) {
            product.setPrice(data.getPrice());
        }
        if (data.getStock() >= 0) {
            product.setStock(data.getStock());
        }
        if (data.getCategory() != null) {
            product.setCategory(data.getCategory());
        }
        if (data.getThumbnails() != null) {
            product.setThumbnails(data.getThumbnails());
        }

        Product updated = productRepository.save(product);
        return new ProductDTO(updated);
    }

    public void deleteProduct(String id) {
        if (!productRepository.existsById(id)) {
            throw new IllegalArgumentException("Producto no encontrado");
        }
        productRepository.deleteById(id);
    }

    public void reserveStock(String id, int quantity) {
        Query query = new Query(Criteria.where("_id").is(id).and("stock").gte(quantity));
        Update update = new Update().inc("stock", -quantity);
        UpdateResult result = mongoTemplate.updateFirst(query, update, Product.class);
        if (result.getModifiedCount() == 0) {
            throw new IllegalArgumentException("Stock insuficiente o producto no encontrado");
        }
    }

    public void restoreStock(String id, int quantity) {
        Query query = new Query(Criteria.where("_id").is(id));
        Update update = new Update().inc("stock", quantity);
        mongoTemplate.updateFirst(query, update, Product.class);
    }
}
