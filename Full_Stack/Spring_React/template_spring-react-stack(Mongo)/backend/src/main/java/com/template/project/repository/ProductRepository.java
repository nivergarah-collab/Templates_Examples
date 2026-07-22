/*
  ProductRepository.java
  ---
  Repositorio Spring Data MongoDB para la entidad Product.
  Proporciona metodos CRUD y consultas paginadas con filtros
  por categoria y/o estado.
  Equivalente al ProductDAO del template Express.
*/

package com.template.project.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.template.project.model.Product;

@Repository
public interface ProductRepository extends MongoRepository<Product, String> {

    Page<Product> findByCategory(String category, Pageable pageable);

    Page<Product> findByStatus(boolean status, Pageable pageable);

    Page<Product> findByCategoryAndStatus(String category, boolean status, Pageable pageable);
}
