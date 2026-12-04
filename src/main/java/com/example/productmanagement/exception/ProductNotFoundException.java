package com.example.productmanagement.exception;

public class ProductNotFoundException extends RuntimeException {

    public ProductNotFoundException(String message) {
        super(message);
    }

    public ProductNotFoundException(Integer id) {
        super("Product not found with ID: " + id);
    }
}
