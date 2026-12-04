# Product Management System REST API

## Layer 4: Database Layer (MySQL Schema)
* **Table:** `Products`
* **Columns:**
  * `ProductID` (INT, PRIMARY KEY, AUTO_INCREMENT)
  * `ProductName` (VARCHAR(100), NOT NULL)
  * `Category` (VARCHAR(50), NOT NULL)
  * `Price` (DECIMAL(10,2), NOT NULL)
  * `Quantity` (INT, NOT NULL)

## Layer 3: Persistence Layer (Spring Data JPA)
* **Entity:** `@Entity Product` mapping `Products` table
* **Repository:** `ProductRepository extends JpaRepository<Product, Integer>`
* **Custom Query Signatures:**
  * `findByPriceGreaterThanEqual(BigDecimal minPrice)`
  * `findByCategoryIgnoreCase(String category)`
  * `findTopNByOrderByQuantityDesc(Pageable pageable)`

## Layer 2: Business Logic Layer (Service Architecture)
* **Validations:** Price $> 0.00$, quantity $\ge 0$.
* **Calculations:** Low-stock warnings and quantity-based sorting.
* **Service Interface & Implementation:** `ProductService` managing stock, categories, and price filtering.

## Layer 1: Presentation Layer (REST API Endpoints Specification)

| Operation | HTTP | Path | Input Payload / Query | Output Body | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| ProductAdd | POST | `/api/v1/products` | Body: `ProductDTO` | `ProductDTO` | 201 |
| ProductDisplay | GET | `/api/v1/products` | None | `List<ProductDTO>` | 200 |
| ProductGetById | GET | `/api/v1/products/{productId}` | Path: `productId` | `ProductDTO` | 200 |
| ProductUpdate | PUT | `/api/v1/products/{productId}` | Path: `productId`, Body: DTO | `ProductDTO` | 200 |
| ProductDelete | DELETE | `/api/v1/products/{productId}` | Path: `productId` | Void | 204 |
| Rep: Price | GET | `/api/v1/products/reports/price` | Query: `minPrice` | `List<ProductDTO>` | 200 |
| Rep: Category | GET | `/api/v1/products/reports/category` | Query: `category` | `List<ProductDTO>` | 200 |
| Rep: TopStock | GET | `/api/v1/products/reports/top-stock` | Query: `limit` | `List<ProductDTO>` | 200 |