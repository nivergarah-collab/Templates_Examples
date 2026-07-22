/*
  ProductDTO.java
  ---
  Data Transfer Object para productos. Se construye a partir de
  una entidad Product y expone los campos necesarios para la
  respuesta de la API. No incluye datos internos ni de auditoria
  a menos que se requieran explicitamente.
  Equivalente a los objetos que se retornaban en los controladores
  de Express con res.json().
*/

package com.template.project.dto;

import java.util.List;

import com.template.project.model.Product;

public class ProductDTO {

    private String id;
    private String title;
    private String description;
    private String code;
    private double price;
    private int stock;
    private String category;
    private List<String> thumbnails;
    private boolean status;

    public ProductDTO(Product product) {
        this.id = product.getId();
        this.title = product.getTitle();
        this.description = product.getDescription();
        this.code = product.getCode();
        this.price = product.getPrice();
        this.stock = product.getStock();
        this.category = product.getCategory();
        this.thumbnails = product.getThumbnails();
        this.status = product.isStatus();
    }

    public String getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public String getCode() {
        return code;
    }

    public double getPrice() {
        return price;
    }

    public int getStock() {
        return stock;
    }

    public String getCategory() {
        return category;
    }

    public List<String> getThumbnails() {
        return thumbnails;
    }

    public boolean isStatus() {
        return status;
    }
}
