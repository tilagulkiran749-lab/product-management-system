package com.example.productmanagement.service;

import com.example.productmanagement.dto.ProductDTO;

import java.math.BigDecimal;
import java.util.List;

public interface ProductService {

    int LOW_STOCK_THRESHOLD = 10;

    ProductDTO add(ProductDTO productDTO);

    List<ProductDTO> getAll();

    ProductDTO getById(Integer id);

    ProductDTO update(Integer id, ProductDTO productDTO);

    void delete(Integer id);

    List<ProductDTO> getByMinPrice(BigDecimal minPrice);

    List<ProductDTO> getByCategory(String category);

    List<ProductDTO> getTopStock(int limit);

    boolean isLowStock(Integer id);
}
