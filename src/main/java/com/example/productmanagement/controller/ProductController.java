package com.example.productmanagement.controller;

import com.example.productmanagement.dto.ProductDTO;
import com.example.productmanagement.service.ProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/v1/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    // Operation: ProductAdd | POST /api/v1/products | Status: 201
    @PostMapping
    public ResponseEntity<ProductDTO> addProduct(@Valid @RequestBody ProductDTO productDTO) {
        ProductDTO createdProduct = productService.add(productDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdProduct);
    }

    // Operation: ProductDisplay | GET /api/v1/products | Status: 200
    @GetMapping
    public ResponseEntity<List<ProductDTO>> getAllProducts() {
        return ResponseEntity.ok(productService.getAll());
    }

    // Operation: Rep: Price | GET /api/v1/products/reports/price | Status: 200
    @GetMapping("/reports/price")
    public ResponseEntity<List<ProductDTO>> getProductsByMinPrice(@RequestParam("minPrice") BigDecimal minPrice) {
        return ResponseEntity.ok(productService.getByMinPrice(minPrice));
    }

    // Operation: Rep: Category | GET /api/v1/products/reports/category | Status: 200
    @GetMapping("/reports/category")
    public ResponseEntity<List<ProductDTO>> getProductsByCategory(@RequestParam("category") String category) {
        return ResponseEntity.ok(productService.getByCategory(category));
    }

    // Operation: Rep: TopStock | GET /api/v1/products/reports/top-stock | Status: 200
    @GetMapping("/reports/top-stock")
    public ResponseEntity<List<ProductDTO>> getTopStockProducts(@RequestParam(value = "limit", defaultValue = "5") int limit) {
        return ResponseEntity.ok(productService.getTopStock(limit));
    }

    // Operation: ProductGetById | GET /api/v1/products/{productId} | Status: 200
    @GetMapping("/{productId:[0-9]+}")
    public ResponseEntity<ProductDTO> getProductById(@PathVariable("productId") Integer productId) {
        return ResponseEntity.ok(productService.getById(productId));
    }

    // Operation: ProductUpdate | PUT /api/v1/products/{productId} | Status: 200
    @PutMapping("/{productId:[0-9]+}")
    public ResponseEntity<ProductDTO> updateProduct(@PathVariable("productId") Integer productId,
                                                    @Valid @RequestBody ProductDTO productDTO) {
        return ResponseEntity.ok(productService.update(productId, productDTO));
    }

    // Operation: ProductDelete | DELETE /api/v1/products/{productId} | Status: 204
    @DeleteMapping("/{productId:[0-9]+}")
    public ResponseEntity<Void> deleteProduct(@PathVariable("productId") Integer productId) {
        productService.delete(productId);
        return ResponseEntity.noContent().build();
    }
}
