# Employee Management System

Spring Boot 3.3.5 backend with JWT authentication, role-based authorization, full CRUD for employees, departments, roles, users, and salaries, global exception handling, bean validation, and Swagger/OpenAPI documentation.

---

## Table of Contents

- [What Was Wrong (Original Issues)](#what-was-wrong-original-issues)
- [What Was Fixed](#what-was-fixed)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Setup & Run](#setup--run)
- [Database Configuration](#database-configuration)
- [Security & Authentication](#security--authentication)
- [Default Seed Data](#default-seed-data)
- [CORS Configuration](#cors-configuration)
- [Complete API Endpoint Reference](#complete-api-endpoint-reference)
  - [Authentication](#authentication)
  - [Employees](#employees)
  - [Departments](#departments)
  - [Roles](#roles)
  - [Users](#users)
  - [Salaries](#salaries)
- [Error Response Format](#error-response-format)
- [API Documentation (Swagger)](#api-documentation-swagger)
- [Frontend Integration Notes](#frontend-integration-notes)

---

## What Was Wrong (Original Issues)

The original project had multiple show-stopping and logic errors:

| # | Issue | Impact |
|---|-------|--------|
| 1 | `spring-boot-starter-parent` version `4.1.1` (does not exist) | Maven build fails; app cannot start |
| 2 | `spring-boot-starter-validation-test` artifact (does not exist) | Maven build fails |
| 3 | `jwt.secret=${JWT_SECRET}` with no fallback | `NullPointerException` on login if env var missing |
| 4 | No global exception handling | "Not found" returned HTTP 500 instead of 404 |
| 5 | No `@Valid` / bean constraints on any DTO despite validation starter | Invalid/null data reaches the database |
| 6 | User update always forced + re-encoded password | No support for partial updates; password re-hashed unnecessarily |
| 7 | `EmployeeService.updateEmployee` set a transient `Department` directly | Risk of `TransientPropertyValueException` / FK violation |
| 8 | HEAD check endpoints called service and ignored result → 500 on missing | HEAD should return 404, not 500 |
| 9 | Inconsistent CRUD coverage | Missing GET-by-id, PUT, DELETE on several resources |
| 10 | Raw JPA entities returned instead of DTOs | API coupled to DB schema; password could leak |
| 11 | No authorization (`@PreAuthorize`) | Any authenticated user could mutate everything |
| 12 | `Salary.paymentDate` stored as `String`; `double` used for money | Invalid date queries; floating-point rounding errors |
| 13 | Salary modeled twice (`double salary` on `Employee` + `Salary` entity) | Redundant and contradictory data model |

---

## What Was Fixed

1. **Build:** Upgraded to Spring Boot `3.3.5`, removed non-existent test starter, added `spring-boot-starter-test` + `spring-security-test`.
2. **JWT secret:** Added a fallback value (`jwt.secret=${JWT_SECRET:change-me-in-production-min-32-chars}`) so the app starts even if the env var is absent.
3. **Global exception handling:** `@RestControllerAdvice` maps `ResourceNotFoundException` → 404, validation failures → 400, generic errors → 500 with a consistent `ErrorResponseDTO`.
4. **Validation:** `@Valid` on all request bodies; bean-validation constraints (`@NotBlank`, `@Email`, `@Positive`, `@Size`, etc.) on all DTOs and entities.
5. **User update:** Password is only re-encoded when a new value is supplied; partial updates supported.
6. **Employee department:** Looked up by ID from the repository instead of accepting a detached entity.
7. **Full CRUD:** Added missing GET-by-id, PUT, DELETE endpoints for departments, employees, roles, users, and salaries.
8. **DTOs everywhere:** All controllers return DTOs; raw entities are never exposed.
9. **Authorization:** `@PreAuthorize` role guards on every mutating endpoint (`ADMIN`, `HR`, `EMPLOYEE`).
10. **Data model:** `Salary.amount` is `BigDecimal`, `paymentDate` is `LocalDate`, unique constraints on `username`/`email`/`name`, removed redundant `double salary` field.
11. **API docs:** SpringDoc OpenAPI + Swagger UI enabled.
12. **Seed data:** `DataLoader` creates roles (`ADMIN`, `HR`, `EMPLOYEE`) and a default `admin` user on startup.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Spring Boot 3.3.5 |
| Language | Java 17 |
| Web | Spring MVC (webmvc) |
| Security | Spring Security + JWT (jjwt 0.12.6) |
| Data | Spring Data JPA, Hibernate, MySQL Connector/J |
| Validation | Spring Validation (Jakarta Bean Validation) |
| API Docs | SpringDoc OpenAPI (Swagger UI) |
| Build | Maven |

---

## Project Structure

```
src/main/java/com/example/employee_management/
├── EmployeeManagementApplication.java
├── bootstrap/
│   └── DataLoader.java                    # Seeds roles + default admin user
├── controller/
│   ├── AuthController.java
│   ├── EmployeeController.java
│   ├── DepartmentController.java
│   ├── RoleController.java
│   ├── UserController.java
│   └── SalaryController.java
├── dto/
│   ├── AuthResponseDTO.java
│   ├── ErrorResponseDTO.java
│   ├── LoginRequestDTO.java
│   ├── EmployeeRequestDTO.java
│   ├── EmployeeResponseDTO.java
│   ├── DepartmentRequestDTO.java
│   ├── DepartmentResponseDTO.java
│   ├── RoleRequestDTO.java
│   ├── RoleResponseDTO.java
│   ├── UserRequestDTO.java
│   ├── UserResponseDTO.java
│   ├── SalaryRequestDTO.java
│   └── SalaryResponseDTO.java
├── exception/
│   ├── GlobalExceptionHandler.java
│   └── ResourceNotFoundException.java
├── model/
│   ├── Employee.java
│   ├── Department.java
│   ├── Role.java
│   ├── User.java
│   └── Salary.java
├── repository/
│   ├── EmployeeRepository.java
│   ├── DepartmentRepository.java
│   ├── RoleRepository.java
│   ├── UserRepository.java
│   └── SalaryRepository.java
└── security/
    ├── SecurityConfig.java
    ├── JwtService.java
    ├── CustomUserDetailsService.java
    └── JwtAuthenticationFilter.java
```

---

## Setup & Run

### Prerequisites

- Java 17+
- Maven (or `./mvnw`)
- MySQL 8.x running locally

### 1. Create the database

```sql
CREATE DATABASE employee_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Configure environment

Copy/adjust `src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/employee_management
spring.datasource.username=root
spring.datasource.password=YOUR_DB_PASSWORD
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect

jwt.secret=${JWT_SECRET:change-me-in-production-min-32-chars}

server.port=8080
```

Set a strong JWT secret (recommended, base32-encoded, ≥32 chars):

```bash
export JWT_SECRET=your-base32-encoded-secret-here
```

### 3. Build and run

```bash
# Using the Maven wrapper
./mvnw spring-boot:run

# Or package first
./mvnw clean package
java -jar target/employee-management-0.0.1-SNAPSHOT.jar
```

The API will be available at `http://localhost:8080`.

---

## Database Configuration

| Property | Default | Notes |
|----------|---------|-------|
| `spring.jpa.hibernate.ddl-auto` | `update` | Auto-creates/updates tables on startup. Use `validate` in production with Flyway/Liquibase. |
| `spring.jpa.show-sql` | `true` | Logs SQL statements. |
| `spring.datasource.url` | `jdbc:mysql://localhost:3306/employee_management` | Change host/port/db name as needed. |

---

## Security & Authentication

### Authentication flow

1. Client calls `POST /auth/login` with `{ "username", "password" }`.
2. Server validates credentials against the database.
3. Server returns a JWT (valid for 1 hour) in `AuthResponseDTO`.
4. Client stores the token and sends it on every subsequent request:

```
Authorization: Bearer <jwt-token>
```

### Role-based authorization

Endpoints are guarded with Spring Security `@PreAuthorize`:

| Role | Can do |
|------|--------|
| `ADMIN` | Full access to all endpoints |
| `HR` | Manage employees, departments, salaries; read users/roles |
| `EMPLOYEE` | Read-only access to authenticated endpoints |

Public endpoints (no token required):
- `POST /auth/login`
- `GET /error`
- Swagger docs: `/v3/api-docs/**`, `/swagger-ui/**`

All other endpoints require a valid JWT.

### Password hashing

Passwords are hashed with `BCryptPasswordEncoder` before storage. On user update, the password is only re-hashed if a new non-blank password is provided.

---

## Default Seed Data

The `DataLoader` bean runs on startup and creates only system reference roles:

**Roles:** `ADMIN`, `HR`, `EMPLOYEE`

No default admin user or employee is hardcoded anymore. All business data (employees, salaries, departments, users) must be created through the REST API. Make sure at least one user with the `ADMIN` role exists in the database before logging in.

---

## CORS Configuration

CORS is enabled for frontend integration. By default it allows all origins (`*`) with credentials. Methods allowed: `GET`, `POST`, `PUT`, `DELETE`, `OPTIONS`, `HEAD`. Headers: `Authorization`, `Content-Type`, `Accept`.

**For production**, tighten `setAllowedOriginPatterns` in `SecurityConfig.java` to your actual frontend domain(s), e.g.:

```java
configuration.setAllowedOrigins(List.of("https://your-frontend.com"));
```

---

## Complete API Endpoint Reference

Base URL: `http://localhost:8080`

All mutating endpoints require `Authorization: Bearer <token>`.

### Authentication

| Method | Endpoint | Request Body | Response | Access |
|--------|----------|--------------|----------|--------|
| POST | `/auth/login` | `LoginRequestDTO` (`username`, `password`) | `AuthResponseDTO` (`token`, `tokenType`, `username`, `expiresIn`) | Public |

**Login request example:**

> Replace `admin` / `password123` with the credentials of an `ADMIN` user you have created in the database (no default admin user is seeded).

```json
{
  "username": "admin",
  "password": "password123"
}
```

**Login response example:**

```json
{
  "token": "eyJhbG...",
  "tokenType": "Bearer",
  "username": "admin",
  "expiresIn": 3600000
}
```

---

### Employees

Base path: `/employees`

| Method | Endpoint | Request Body | Response | Access |
|--------|----------|--------------|----------|--------|
| GET | `/employees` | — | `List<EmployeeResponseDTO>` | Authenticated |
| GET | `/employees/{id}` | — | `EmployeeResponseDTO` | Authenticated |
| POST | `/employees` | `EmployeeRequestDTO` | `EmployeeResponseDTO` | ADMIN / HR |
| PUT | `/employees/{id}` | `EmployeeRequestDTO` | `EmployeeResponseDTO` | ADMIN / HR |
| DELETE | `/employees/{id}` | — | 204 No Content | ADMIN |

**EmployeeRequestDTO:**

```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@company.com",
  "phone": "+1234567890",
  "position": "Software Engineer",
  "salary": 75000.00,
  "departmentId": 1
}
```

**EmployeeResponseDTO:**

```json
{
  "id": 1,
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@company.com",
  "phone": "+1234567890",
  "position": "Software Engineer",
  "salary": 75000.00,
  "departmentId": 1,
  "departmentName": "Engineering"
}
```

---

### Departments

Base path: `/departments`

| Method | Endpoint | Request Body | Response | Access |
|--------|----------|--------------|----------|--------|
| GET | `/departments` | — | `List<DepartmentResponseDTO>` | Authenticated |
| GET | `/departments/{id}` | — | `DepartmentResponseDTO` | Authenticated |
| POST | `/departments` | `DepartmentRequestDTO` | `DepartmentResponseDTO` | ADMIN / HR |
| PUT | `/departments/{id}` | `DepartmentRequestDTO` | `DepartmentResponseDTO` | ADMIN / HR |
| DELETE | `/departments/{id}` | — | 204 No Content | ADMIN |

**DepartmentRequestDTO / ResponseDTO:**

```json
{
  "name": "Engineering",
  "description": "Software development department"
}
```

---

### Roles

Base path: `/roles`

| Method | Endpoint | Request Body | Response | Access |
|--------|----------|--------------|----------|--------|
| GET | `/roles` | — | `List<RoleResponseDTO>` | Authenticated |
| GET | `/roles/{id}` | — | `RoleResponseDTO` | Authenticated |
| POST | `/roles` | `RoleRequestDTO` | `RoleResponseDTO` | ADMIN |
| PUT | `/roles/{id}` | `RoleRequestDTO` | `RoleResponseDTO` | ADMIN |
| DELETE | `/roles/{id}` | — | 204 No Content | ADMIN |

**RoleRequestDTO / ResponseDTO:**

```json
{
  "name": "HR",
  "description": "Human Resources"
}
```

---

### Users

Base path: `/users`

| Method | Endpoint | Request Body | Response | Access |
|--------|----------|--------------|----------|--------|
| GET | `/users` | — | `List<UserResponseDTO>` | Authenticated |
| GET | `/users/{id}` | — | `UserResponseDTO` | Authenticated |
| POST | `/users` | `UserRequestDTO` | `UserResponseDTO` | ADMIN |
| PUT | `/users/{id}` | `UserRequestDTO` | `UserResponseDTO` | ADMIN |
| DELETE | `/users/{id}` | — | 204 No Content | ADMIN |

**UserRequestDTO:**

```json
{
  "username": "jdoe",
  "password": "securePass123",
  "email": "john.doe@company.com",
  "employeeId": 1,
  "roleId": 2
}
```

**UserResponseDTO:**

```json
{
  "id": 1,
  "username": "jdoe",
  "email": "john.doe@company.com",
  "employeeId": 1,
  "roleId": 2,
  "roleName": "EMPLOYEE"
}
```

> Note: `password` is write-only in requests and never returned in responses.

---

### Salaries

Base path: `/salaries`

| Method | Endpoint | Request Body | Response | Access |
|--------|----------|--------------|----------|--------|
| GET | `/salaries` | — | `List<SalaryResponseDTO>` | Authenticated |
| GET | `/salaries/{id}` | — | `SalaryResponseDTO` | Authenticated |
| GET | `/salaries/employee/{employeeId}` | — | `List<SalaryResponseDTO>` | Authenticated |
| POST | `/salaries` | `SalaryRequestDTO` | `SalaryResponseDTO` | ADMIN / HR |
| PUT | `/salaries/{id}` | `SalaryRequestDTO` | `SalaryResponseDTO` | ADMIN / HR |
| DELETE | `/salaries/{id}` | — | 204 No Content | ADMIN |

**SalaryRequestDTO:**

```json
{
  "amount": 75000.00,
  "paymentDate": "2024-01-15",
  "employeeId": 1
}
```

**SalaryResponseDTO:**

```json
{
  "id": 1,
  "amount": 75000.00,
  "paymentDate": "2024-01-15",
  "employeeId": 1
}
```

---

## Error Response Format

All errors return a consistent JSON body:

```json
{
  "timestamp": "2024-01-15T10:30:00",
  "status": 404,
  "error": "Not Found",
  "message": "Employee not found with ID: 999",
  "path": "/employees/999"
}
```

| HTTP Status | Meaning |
|-------------|---------|
| 200 | Success |
| 204 | Delete succeeded (no content) |
| 400 | Validation error / bad request |
| 401 | Unauthorized (missing/invalid token) |
| 403 | Forbidden (insufficient role) |
| 404 | Resource not found |
| 500 | Internal server error |

---

## API Documentation (Swagger)

Interactive API docs are auto-generated and available at:

- **Swagger UI:** `http://localhost:8080/swagger-ui.html`
- **OpenAPI JSON:** `http://localhost:8080/v3/api-docs`

Your frontend team can use `/v3/api-docs` to generate API clients, or use the Swagger UI to manually test every endpoint, see required headers, request bodies, and response schemas.

---

## Frontend Integration Notes

1. **Auth first:** Call `POST /auth/login` to obtain a JWT.
2. **Store token:** Save it in memory/localStorage (httpOnly cookie recommended).
3. **Send token on all requests:** `Authorization: Bearer <token>`.
4. **Handle 401:** Redirect to login when the token expires (1 hour TTL).
5. **Handle 403:** Show "insufficient permissions" when the user's role doesn't match the endpoint requirement.
6. **Date format:** Salary `paymentDate` uses ISO format `yyyy-MM-dd` (e.g., `"2024-01-15"`).
7. **Money:** Amounts use decimal numbers (e.g., `75000.00`), parsed as `BigDecimal` on the backend.
8. **CORS:** If your frontend runs on a different port/domain, ensure it's in `setAllowedOriginPatterns` in `SecurityConfig.java`.

---

## License

Internal project.