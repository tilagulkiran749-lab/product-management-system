#Output

<img width="1920" height="1020" alt="Screenshot 2026-12-07 213852" src="https://github.com/user-attachments/assets/79719b19-56e8-448d-a7ae-0b43f6cd0331" />

# Product's — REST API & Inventory Management

A 4-tier RESTful API and modern dashboard built with **Spring Boot 4**, **Java 21**, **Spring Data JPA**, and **MySQL**, adhering to layered architecture principles and clean code practices. All prices are in Indian Rupees (₹ INR).

---

## 🏗️ Architecture Layers

* **Layer 1: Presentation Layer** – `ProductController`, `GlobalExceptionHandler`
* **Layer 2: Business Logic Layer** – `ProductService`, `ProductServiceImpl` (with low-stock threshold monitoring at $< 10$ units)
* **Layer 3: Persistence Layer** – `ProductRepository` (Spring Data JPA custom query methods)
* **Layer 4: Database Layer** – MySQL schema (`Products` table) configured in `schema.sql` and `application.properties`

---

## 🚀 Quick Start

### 1. Database Configuration
Ensure MySQL is running on `localhost:3306` with database `product_db`:
```sql
CREATE DATABASE IF NOT EXISTS product_db;
```
Configure your credentials in `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/product_db
spring.datasource.username=root
spring.datasource.password=your_password
```

### 2. Run the Application
* **In VS Code:** Open `ProductmanagementApplication.java` and click **Run**, or press `F5`.
* **Using Maven Wrapper:**
  ```powershell
  .\mvnw.cmd spring-boot:run
  ```
The server will start on `http://localhost:8080`.

---

## 📡 API Endpoints Reference

Base URL: `http://localhost:8080/api/v1/products`

| Operation | HTTP Method | Endpoint Link | Request Body | Response Status | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Add Product** | `POST` | `/api/v1/products` | `ProductDTO` (JSON) | `201 Created` | Creates a new product |
| **Get All Products** | `GET` | `/api/v1/products` | None | `200 OK` | Retrieves all products |
| **Get Product By ID** | `GET` | `/api/v1/products/{productId}` | None | `200 OK` | Retrieves single product |
| **Update Product** | `PUT` | `/api/v1/products/{productId}` | `ProductDTO` (JSON) | `200 OK` | Updates existing product |
| **Delete Product** | `DELETE` | `/api/v1/products/{productId}` | None | `204 No Content` | Deletes product by ID |
| **Report: Price** | `GET` | `/api/v1/products/reports/price` | Query: `minPrice` | `200 OK` | Products with price $\ge$ minPrice |
| **Report: Category** | `GET` | `/api/v1/products/reports/category` | Query: `category` | `200 OK` | Products in category (case-insensitive) |
| **Report: Top Stock** | `GET` | `/api/v1/products/reports/top-stock` | Query: `limit` | `200 OK` | Top products by stock descending |

---

## 📝 Detailed Endpoint Specifications

### 1. Add Product
* **Method:** `POST`
* **URL:** `http://localhost:8080/api/v1/products`
* **Headers:** `Content-Type: application/json`
* **Request Body:**
  ```json
  {
    "productName": "Wireless Mechanical Keyboard",
    "category": "Electronics",
    "price": 129.99,
    "quantity": 25
  }
  ```
* **Response Status:** `201 Created`
* **Response Body:**
  ```json
  {
    "productId": 1,
    "productName": "Wireless Mechanical Keyboard",
    "category": "Electronics",
    "price": 129.99,
    "quantity": 25
  }
  ```

---

### 2. Display All Products
* **Method:** `GET`
* **URL:** `http://localhost:8080/api/v1/products`
* **Request Body:** None
* **Response Status:** `200 OK`
* **Response Body:**
  ```json
  [
    {
      "productId": 1,
      "productName": "Wireless Mechanical Keyboard",
      "category": "Electronics",
      "price": 129.99,
      "quantity": 25
    },
    {
      "productId": 2,
      "productName": "USB-C Multiport Hub",
      "category": "Electronics",
      "price": 45.50,
      "quantity": 4
    }
  ]
  ```

---

### 3. Get Product By ID
* **Method:** `GET`
* **URL:** `http://localhost:8080/api/v1/products/1`
* **Request Body:** None
* **Response Status:** `200 OK`
* **Response Body:**
  ```json
  {
    "productId": 1,
    "productName": "Wireless Mechanical Keyboard",
    "category": "Electronics",
    "price": 129.99,
    "quantity": 25
  }
  ```

---

### 4. Update Product
* **Method:** `PUT`
* **URL:** `http://localhost:8080/api/v1/products/1`
* **Headers:** `Content-Type: application/json`
* **Request Body:**
  ```json
  {
    "productName": "Wireless Mechanical Keyboard (RGB Pro)",
    "category": "Electronics",
    "price": 149.99,
    "quantity": 30
  }
  ```
* **Response Status:** `200 OK`
* **Response Body:**
  ```json
  {
    "productId": 1,
    "productName": "Wireless Mechanical Keyboard (RGB Pro)",
    "category": "Electronics",
    "price": 149.99,
    "quantity": 30
  }
  ```

---

### 5. Delete Product
* **Method:** `DELETE`
* **URL:** `http://localhost:8080/api/v1/products/1`
* **Request Body:** None
* **Response Status:** `204 No Content`
* **Response Body:** *(Empty)*

---

### 6. Report: Minimum Price Filter
* **Method:** `GET`
* **URL:** `http://localhost:8080/api/v1/products/reports/price?minPrice=50.00`
* **Request Body:** None
* **Response Status:** `200 OK`
* **Response Body:**
  ```json
  [
    {
      "productId": 1,
      "productName": "Wireless Mechanical Keyboard",
      "category": "Electronics",
      "price": 129.99,
      "quantity": 25
    }
  ]
  ```

---

### 7. Report: Category Filter (Case-Insensitive)
* **Method:** `GET`
* **URL:** `http://localhost:8080/api/v1/products/reports/category?category=electronics`
* **Request Body:** None
* **Response Status:** `200 OK`
* **Response Body:**
  ```json
  [
    {
      "productId": 1,
      "productName": "Wireless Mechanical Keyboard",
      "category": "Electronics",
      "price": 129.99,
      "quantity": 25
    }
  ]
  ```

---

### 8. Report: Top Stock Filter
* **Method:** `GET`
* **URL:** `http://localhost:8080/api/v1/products/reports/top-stock?limit=2`
* **Request Body:** None
* **Response Status:** `200 OK`
* **Response Body:**
  ```json
  [
    {
      "productId": 1,
      "productName": "Wireless Mechanical Keyboard",
      "category": "Electronics",
      "price": 129.99,
      "quantity": 25
    },
    {
      "productId": 3,
      "productName": "Ergonomic Office Chair",
      "category": "Furniture",
      "price": 289.00,
      "quantity": 15
    }
  ]
  ```

---

## ⚠️ Error Handling & Validations

### 1. Validation Error (`400 Bad Request`)
Triggered when fields fail Jakarta validations (e.g. empty strings, `price <= 0.00`, or `quantity < 0`):
* **Endpoint:** `POST /api/v1/products`
* **Request Body:**
  ```json
  {
    "productName": "",
    "category": "",
    "price": -10.00,
    "quantity": -5
  }
  ```
* **Response Status:** `400 Bad Request`
* **Response Body:**
  ```json
  {
    "timestamp": "2026-11-14T14:30:00.000",
    "status": 400,
    "error": "Validation Failed",
    "message": "Validation failed for one or more fields",
    "fieldErrors": {
      "productName": "Product name is required",
      "category": "Category is required",
      "price": "Price must be greater than 0.00",
      "quantity": "Quantity must be greater than or equal to 0"
    }
  }
  ```

### 2. Not Found Error (`404 Not Found`)
Triggered when querying, updating, or deleting a non-existent ID:
* **Endpoint:** `GET /api/v1/products/99999`
* **Response Status:** `404 Not Found`
* **Response Body:**
  ```json
  {
    "timestamp": "2026-11-14T14:30:00.000",
    "status": 404,
    "error": "Not Found",
    "message": "Product not found with ID: 99999"
  }
  ```

---

## 🧪 Testing Tools Included

* **VS Code REST Client:** Open [products.http](products.http) and click **"Send Request"** above each scenario.
* **Postman:** Import [products.http](products.http) directly into Postman via the **Import** button.
* **Chrome Browser:** Paste any `GET` URL (e.g. `http://localhost:8080/api/v1/products`) directly in the address bar.

## Category and validation improvements

- The Add/Edit Product category field provides suggestions for common categories and categories already used in the inventory.
- Users can type a new category; successfully saved custom categories are remembered in the current browser using local storage.
- Category suggestions are deduplicated without regard to letter case.
- Product names and categories are whitespace-normalized by the backend.
- Product name and category lengths are validated by both the browser and the API (100 and 60 characters respectively).
- The form validates positive prices and whole-number quantities before submitting.

Custom category suggestions are browser-specific. The selected category itself is stored with the product in the H2 database, so it remains part of the product record when the application is opened elsewhere.


## 📸 Application Screenshots

### 1. Home Screen
![Home Screen](./images/assets/homescreen.png)

### 2. Add Product
![Add Product](./images/assets/add_product.png)

### 3. Edit Product
![Edit Product](./images/assets/edit_product.png)

### 4. Low Stock Products
![Low Stock Products](./images/assets/lowstock.png)

### 5. Filter Products by Category
![Filter Based on Category](./images/assets/FilterBasedOnCategory.png)

### 6. Filter Products by Price
![Filter Based on Price](./images/assets/FilterBasedOnPrice.png)

### 7. Filter Products by Stock
![Filter Based on Stock](./images/assets/FilterBasedOnStock.png)

👨‍💻 Author

Developed by: Your Full Name

USN: 4AL24CS107
Department: Computer science and engineering
College: Alvas Engineering College
Academic Project

Developed as part of the academic project submission.
