# 📚 E-Commerce Bookstore — Full-Stack Application

A complete, production-ready full-stack e-commerce bookstore built with **Spring Boot 3.2.0** (backend) and **Angular 22** (frontend), developed as a Capstone Project using **IBM BOB** (Agentic AI IDE).

---

## 🚀 Project Overview

This project demonstrates end-to-end AI-assisted development of a real-world e-commerce platform. The application supports the complete shopping lifecycle — from browsing and searching books to placing orders, tracking deliveries, and managing an admin product catalog.

> **Built with IBM BOB** — IBM's Agentic AI IDE was used throughout the project for architecture design, code generation, debugging, and issue resolution.

---

## ✨ Features

### 👤 User Management
- Registration & login with JWT authentication
- BCrypt password encoding
- Role-based access control (`ROLE_USER`, `ROLE_ADMIN`)
- Gift points system — earn 1% of order value on every purchase

### 📖 Product Catalog
- 33 books across 12 categories
- Search by title, author, description
- Filter by category, brand, price range
- Pagination and sorting
- Related product recommendations
- Star ratings and customer reviews

### 🛒 Shopping Cart
- Add, update quantity, remove items
- Persistent cart per logged-in user
- Real-time subtotal calculation
- Cart automatically cleared after order placement

### 📦 Order Management
- Checkout with delivery address selection
- Gift points redemption at checkout
- Order status tracking (PENDING → CONFIRMED → SHIPPED → DELIVERED)
- Order cancellation within 48-hour window (with stock restore)
- Buy Again — re-add past order items to cart

### 💳 Payment Processing
- Simulated payment gateway
- Methods: Credit Card, Debit Card, UPI, Wallet
- Transaction ID tracking
- Payment status: COMPLETED / REFUNDED

### 🏠 Address Management
- Multiple delivery addresses per user
- Set default address
- Full CRUD operations

### ⚙️ Admin Panel
- Add, edit, delete products
- Manage stock, pricing, categories, brands
- Image URL support

---

## 🛠️ Technology Stack

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Java | 21 | Language |
| Spring Boot | 3.2.0 | Framework |
| Spring Security | 6.x | Authentication & Authorization |
| Spring Data JPA | 3.x | ORM / Database access |
| PostgreSQL | 15+ | Relational database |
| JJWT | 0.12.3 | JWT token generation & validation |
| SpringDoc OpenAPI | 2.x | Swagger UI documentation |
| Maven | 3.6+ | Build tool |

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| Angular | 22 | SPA framework |
| Angular Material | 22 | UI component library |
| TypeScript | 5.x | Language |
| RxJS | 7.x | Reactive programming |
| SCSS | — | Styling |

### Infrastructure
| Tool | Purpose |
|---|---|
| PostgreSQL | Primary database |
| pgAdmin 4 | Database management UI |
| Swagger UI | Interactive API documentation |

---

## 📁 Project Structure

```
Capstone_Project/
├── src/                                    # Spring Boot Backend
│   └── main/
│       ├── java/com/ebookstore/
│       │   ├── config/                     # SecurityConfig, OpenApiConfig
│       │   ├── controller/                 # 8 REST controllers
│       │   │   ├── AuthController.java
│       │   │   ├── ProductController.java
│       │   │   ├── CartController.java
│       │   │   ├── OrderController.java
│       │   │   ├── AddressController.java
│       │   │   ├── ReviewController.java
│       │   │   ├── CategoryController.java
│       │   │   └── BrandController.java
│       │   ├── dto/
│       │   │   ├── request/                # 8 request DTOs
│       │   │   └── response/               # 10 response DTOs
│       │   ├── entity/                     # 12 JPA entities
│       │   ├── exception/                  # GlobalExceptionHandler
│       │   ├── repository/                 # 12 Spring Data repositories
│       │   ├── security/                   # JWT filter, provider, UserPrincipal
│       │   ├── service/                    # 8 service classes
│       │   └── EbookstoreApplication.java
│       └── resources/
│           └── application.properties
│
├── ebookstore-frontend/                    # Angular 22 Frontend
│   └── src/app/
│       ├── guards/                         # authGuard, adminGuard
│       ├── interceptors/                   # JWT auth interceptor
│       ├── models/                         # TypeScript interfaces
│       ├── pages/
│       │   ├── auth/                       # Login, Register
│       │   ├── home/                       # Home page
│       │   ├── products/                   # Product list, Product detail
│       │   ├── cart/                       # Cart
│       │   ├── checkout/                   # Checkout stepper
│       │   ├── orders/                     # Order list, Order detail
│       │   ├── addresses/                  # Address management
│       │   └── admin/                      # Admin product management
│       └── services/                       # HTTP services for all APIs
│
├── docs/
│   ├── VIDEO_RECORDING_GUIDE.md
│   └── VIDEO_RECORDING_GUIDE_FULLSTACK.md
├── pom.xml
└── README.md
```

---

## ⚙️ Prerequisites

- **Java**: 21+ (tested with JDK 25)
- **Node.js**: 18+
- **Angular CLI**: `npm install -g @angular/cli`
- **PostgreSQL**: 12+
- **Maven**: 3.6+

---

## 🔧 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd Capstone_Project
```

### 2. Database Setup

Create the database in PostgreSQL:
```sql
CREATE DATABASE ebookstore_db;
```

Seed required lookup data:
```sql
-- Roles (required for user registration)
INSERT INTO roles (name) VALUES ('ROLE_USER') ON CONFLICT (name) DO NOTHING;
INSERT INTO roles (name) VALUES ('ROLE_ADMIN') ON CONFLICT (name) DO NOTHING;
```

### 3. Configure Backend

Edit `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/ebookstore_db
spring.datasource.username=postgres
spring.datasource.password=your_password

app.jwt.secret=your_jwt_secret_key
app.jwt.expiration=86400000
```

### 4. Run the Backend

**Windows:**
```powershell
set JAVA_HOME=C:\path\to\your\jdk
.\mvnw.cmd spring-boot:run
```

**Linux/Mac:**
```bash
export JAVA_HOME=/path/to/your/jdk
./mvnw spring-boot:run
```

Backend starts at: **http://localhost:8080**  
Swagger UI: **http://localhost:8080/swagger-ui.html**

### 5. Run the Frontend

```bash
cd ebookstore-frontend
npm install
ng serve
```

Frontend starts at: **http://localhost:4200**

---

## 🗄️ Database Schema

The application uses 12 JPA entities with auto-generated tables via Hibernate:

| Table | Description |
|---|---|
| `users` | User accounts, BCrypt passwords, gift points |
| `roles` | ROLE_USER, ROLE_ADMIN |
| `user_roles` | Many-to-many join table |
| `products` | Books — title, author, ISBN, price, stock, rating |
| `categories` | Book genres (Fiction, Science, History, etc.) |
| `brands` | Publishers |
| `carts` | One cart per user |
| `cart_items` | Items in cart with price snapshot |
| `orders` | Orders with status, gift points, cancellation deadline |
| `order_items` | Line items with price-at-purchase |
| `payments` | Payment method, status, transaction ID |
| `addresses` | Delivery addresses with default flag |
| `reviews` | Star ratings and text reviews |

---

## 🔐 Authentication

The API uses JWT (JSON Web Token). Tokens are issued on login and must be included as a Bearer token in the `Authorization` header.

### Register
```http
POST /api/auth/signup
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "9876543210"
}
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "johndoe",
  "password": "password123"
}
```

Response:
```json
{
  "accessToken": "eyJhbGciOiJIUzUxMiJ9...",
  "tokenType": "Bearer",
  "user": {
    "userId": 1,
    "username": "johndoe",
    "email": "john@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "giftPoints": 0.0
  }
}
```

### Using the Token
```http
Authorization: Bearer <your-jwt-token>
```

---

## 🎯 API Endpoints

### Authentication (Public)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login, receive JWT |

### Products (Public)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | Get all products (paginated, filterable) |
| GET | `/api/products/{id}` | Get product by ID |
| GET | `/api/products/search?query=` | Search products |
| GET | `/api/products/top-rated` | Top 10 rated books |
| GET | `/api/products/new-arrivals` | 10 newest books |
| GET | `/api/products/{id}/related` | Related products |
| GET | `/api/products/category/{id}` | Products by category |

### Categories & Brands (Public)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/categories` | All categories |
| GET | `/api/brands` | All brands |

### Cart (Authenticated)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/cart` | Get current cart |
| POST | `/api/cart/items` | Add item to cart |
| PUT | `/api/cart/items/{id}?quantity=N` | Update item quantity |
| DELETE | `/api/cart/items/{id}` | Remove item |
| DELETE | `/api/cart/clear` | Clear entire cart |

### Orders (Authenticated)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/orders` | Place order from cart |
| GET | `/api/orders` | Get order history |
| GET | `/api/orders/{id}` | Get order details |
| PUT | `/api/orders/{id}/cancel` | Cancel order |
| POST | `/api/orders/{id}/payment` | Confirm payment |
| POST | `/api/orders/{id}/buy-again` | Re-add items to cart |

### Addresses (Authenticated)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/addresses` | Get all addresses |
| POST | `/api/addresses` | Add new address |
| PUT | `/api/addresses/{id}` | Update address |
| DELETE | `/api/addresses/{id}` | Delete address |
| PUT | `/api/addresses/{id}/default` | Set as default |

### Reviews
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/reviews/product/{id}` | Get product reviews (public) |
| POST | `/api/reviews` | Add review (authenticated) |
| DELETE | `/api/reviews/{id}` | Delete own review (authenticated) |

### Products — Admin Only
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/products` | Create product |
| PUT | `/api/products/{id}` | Update product |
| DELETE | `/api/products/{id}` | Delete product |

---

## 🤖 AI-Assisted Development with IBM BOB

This project was built entirely using **IBM BOB**, IBM's Agentic AI IDE. BOB was used at every stage:

### What BOB Did
| Stage | BOB's Contribution |
|---|---|
| Architecture | Designed the 12-entity data model and layered backend structure |
| Backend codegen | Generated all entities, repositories, services, controllers, DTOs, security config |
| Frontend codegen | Generated all Angular components, services, interceptors, guards, routing |
| Debugging | Diagnosed and fixed complex framework-level bugs |
| Documentation | Generated this README and the video recording guides |

### Notable Bugs Fixed by BOB
1. **Angular Change Detection** — HTTP responses weren't re-rendering the UI due to Angular 22's zone.js behaviour. Fixed by injecting `ChangeDetectorRef` and calling `detectChanges()` in every subscription callback.

2. **JPA Cart Clear Bug** — After placing an order, `cartItemRepository.deleteByCartCartId()` executed a bulk JPQL delete that bypassed JPA's in-memory cache. The cart still appeared full on next fetch. Fixed by using `cart.getItems().clear()` with `cartRepository.save(cart)`, leveraging `orphanRemoval = true`.

3. **Form Initialization Error (TS2729)** — Angular's `FormBuilder` used at class field level (`form = this.fb.group(...)`) causes "Property used before initialization" because `fb` isn't injected yet. Fixed by moving form initialization into the constructor body.

4. **ISBN Unique Constraint** — Empty string `""` was being stored as ISBN when users left the field blank, causing duplicate key violations. Fixed by converting empty strings to `null` in `ProductService`.

---

## 📊 Project Statistics

| Metric | Count |
|---|---|
| Backend Java files | 60+ |
| Frontend TypeScript/HTML files | 25+ |
| JPA Entities | 12 |
| REST Controllers | 8 |
| API Endpoints | 30+ |
| Angular Pages | 10 |
| Books in Database | 33 |
| Book Categories | 12 |
| Database Tables | 13 |

---

## 🧪 Testing the Application

### Via Swagger UI
1. Open `http://localhost:8080/swagger-ui.html`
2. Use `POST /api/auth/signup` to create a user
3. Use `POST /api/auth/login` to get a JWT token
4. Click **Authorize** → paste `Bearer <token>`
5. Test any authenticated endpoint

### Via Angular UI
1. Open `http://localhost:4200`
2. Register a new account
3. Browse books, add to cart, checkout, place an order

### Via Postman
Import the OpenAPI spec or manually test endpoints with the JWT token in the Authorization header.

---

## 🚀 Running in Production

### Build Backend JAR
```bash
set JAVA_HOME=C:\path\to\jdk
.\mvnw.cmd clean package -DskipTests
java -jar target/ebookstore-0.0.1-SNAPSHOT.jar
```

### Build Frontend
```bash
cd ebookstore-frontend
ng build --configuration production
# Output in: ebookstore-frontend/dist/
```

---

## 📄 Documentation

| File | Description |
|---|---|
| `docs/VIDEO_RECORDING_GUIDE_FULLSTACK.md` | Full script and checklist for capstone video recording |
| `docs/VIDEO_RECORDING_GUIDE.md` | Original backend-only recording guide |
| `http://localhost:8080/swagger-ui.html` | Live interactive API documentation |

---

## 📄 License

This project is created for educational purposes as part of the **Applied AI Specialist Capstone Project**.

---

## 👥 Authors

- **Developer** — Capstone Project Participant
- **AI Assistant** — IBM BOB (Agentic IDE)

---

## 🙏 Acknowledgments

- **IBM BOB** — for AI-assisted architecture, code generation, and debugging throughout the project
- **Spring Boot** community for excellent documentation
- **Angular** team for Angular Material components
- **Applied AI Specialist** program instructors

---

## 🔗 Useful Links

- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [Angular Documentation](https://angular.dev)
- [Angular Material](https://material.angular.io)
- [Spring Security](https://spring.io/projects/spring-security)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [JWT.io](https://jwt.io/)
- [Swagger/OpenAPI](https://swagger.io/)

---

*Built with ❤️ using IBM BOB — AI-Assisted Development*
