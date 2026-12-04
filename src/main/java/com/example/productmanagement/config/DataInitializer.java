package com.example.productmanagement.config;

import com.example.productmanagement.entity.Product;
import com.example.productmanagement.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final ProductRepository productRepository;

    public DataInitializer(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Override
    public void run(String... args) {
        if (productRepository.count() == 0) {
            productRepository.saveAll(List.of(
                Product.builder()
                    .productName("Wireless Mechanical Keyboard")
                    .category("Electronics")
                    .price(new BigDecimal("2499.00"))
                    .quantity(25)
                    .build(),
                Product.builder()
                    .productName("USB-C Multiport Hub")
                    .category("Electronics")
                    .price(new BigDecimal("899.00"))
                    .quantity(4)
                    .build(),
                Product.builder()
                    .productName("Ergonomic Office Chair")
                    .category("Furniture")
                    .price(new BigDecimal("7499.00"))
                    .quantity(15)
                    .build(),
                Product.builder()
                    .productName("Mechanical Switch Pack (70x)")
                    .category("Accessories")
                    .price(new BigDecimal("599.00"))
                    .quantity(8)
                    .build(),
                Product.builder()
                    .productName("4K Ultra-Wide Monitor")
                    .category("Electronics")
                    .price(new BigDecimal("28999.00"))
                    .quantity(12)
                    .build()
            ));
        }
    }
}
