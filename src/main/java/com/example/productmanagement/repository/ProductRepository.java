package com.example.productmanagement.repository;

import com.example.productmanagement.entity.Product;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.math.BigDecimal;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Integer> {

    List<Product> findByPriceGreaterThanEqual(BigDecimal minPrice);

    List<Product> findByCategoryIgnoreCase(String category);

    List<Product> findByOrderByQuantityDesc(Pageable pageable);

    @Query("SELECT p FROM Product p ORDER BY p.quantity DESC")
    List<Product> findTopNByOrderByQuantityDesc(Pageable pageable);
}
