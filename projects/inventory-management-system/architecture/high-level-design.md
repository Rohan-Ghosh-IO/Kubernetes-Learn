# Inventory Management System — High-Level Design (HLD)

## 1. Introduction

### 1.1 Purpose

The Inventory Management System is a web-based application designed to manage business inventory operations through a centralized platform.

It provides functionality for managing products, suppliers, categories, stock movements and inventory-related analytics.

The application follows a microservice-based backend architecture, with a React frontend, independent backend services and a shared PostgreSQL database.

### 1.2 Objectives

- Centralize inventory management operations.
- Provide product, supplier and category management.
- Support stock-in and stock-out transactions.
- Maintain accurate inventory records.
- Provide dashboard analytics and inventory insights.
- Implement secure user authentication.
- Containerize application components using Docker.
- Orchestrate application workloads using Kubernetes.

## 2. System Scope

### 2.1 Functional Scope

| Module | Description |
|---|---|
| Authentication | User registration, login and authentication |
| User Management | User information and role-related operations |
| Product Management | Create, update, retrieve and manage products |
| Category Management | Organize products into categories |
| Supplier Management | Maintain supplier information |
| Inventory Management | Manage stock quantities |
| Transactions | Record stock-in and stock-out operations |
| Dashboard | Display inventory summaries and analytics |

### 2.2 Non-Functional Requirements

| Requirement | Design Consideration |
|---|---|
| Scalability | Independent backend service scaling |
| Maintainability | Modular application structure |
| Availability | Kubernetes workload management |
| Security | JWT authentication and controlled service access |
| Persistence | PostgreSQL with persistent storage |
| Portability | Docker-based application packaging |
| Reliability | Database transactions and persistent data |
| Performance | Efficient API and database queries |

## 3. System Architecture

The system follows a layered architecture with independently deployable backend microservices.

### 3.1 Architecture Overview

```mermaid
flowchart TB
    USER["User"]
    BROWSER["Web Browser"]

    subgraph INFRA["Infrastructure Layer"]
        EC2["AWS EC2 - Ubuntu"]
        K8S["KIND Kubernetes Cluster"]
    end

    subgraph PRESENTATION["Presentation Layer"]
        INGRESS["Ingress Controller"]
        FRONTEND["React Frontend"]
        NGINX["Nginx Reverse Proxy"]
    end

    subgraph SERVICES["Application Layer"]
        AUTH["Authentication Service"]
        INVENTORY["Inventory Service"]
    end

    subgraph DATA["Data Layer"]
        PRISMA["Prisma ORM"]
        DB[("PostgreSQL")]
        STORAGE["Persistent Storage"]
    end

    USER --> BROWSER
    BROWSER --> EC2
    EC2 --> K8S
    K8S --> INGRESS
    INGRESS --> FRONTEND
    FRONTEND --> NGINX

    NGINX --> AUTH
    NGINX --> INVENTORY

    AUTH --> PRISMA
    INVENTORY --> PRISMA
    PRISMA --> DB
    DB --> STORAGE
```

### 3.2 Architectural Layers

**Presentation Layer**

Responsible for user interaction and displaying application information.

Components:
- React frontend.
- TypeScript.
- Tailwind CSS.
- Redux Toolkit.
- Axios.
- Nginx.

**Application Layer**

Responsible for application business logic and API processing.

Components:
- Authentication Service.
- Inventory Service.
- Express.js.
- Node.js.
- TypeScript.

**Data Access Layer**

Responsible for database communication and persistence.

Components:
- Prisma ORM.
- PostgreSQL.
- Persistent storage.

**Infrastructure Layer**

Responsible for hosting and managing application containers.

Components:
- AWS EC2.
- Ubuntu.
- Docker.
- Kubernetes.
- KIND.

## 4. Major System Components

### 4.1 Frontend Application

The frontend provides the user-facing interface.

Responsibilities:

- Application navigation.
- Authentication interface.
- Product and category management.
- Supplier management.
- Inventory operations.
- Transaction history.
- Dashboard analytics.

Technology: React, TypeScript, Vite and Tailwind CSS.

### 4.2 Authentication Service

The Authentication Service manages identity-related operations.

Responsibilities:

- User registration.
- Login.
- Password management.
- JWT generation.
- Token validation.
- Authenticated user information.

Technology: Node.js, Express.js, TypeScript and Prisma.

Internal port: `5001`

### 4.3 Inventory Service

The Inventory Service manages the core business functionality.

Responsibilities:

- Product operations.
- Category operations.
- Supplier operations.
- Inventory transactions.
- Stock management.
- Dashboard analytics.

Technology: Node.js, Express.js, TypeScript and Prisma.

Internal port: `5002`

### 4.4 PostgreSQL Database

PostgreSQL provides centralized relational data storage.

Primary models:

- User
- Product
- Category
- Supplier
- InventoryTransaction

Prisma ORM manages database access for the backend services.

## 5. System Context and Actors

### 5.1 Primary Actor

**Application User**

The user interacts with the system through a web browser.

Primary interactions include:

- Logging into the application.
- Viewing inventory information.
- Managing products.
- Managing suppliers and categories.
- Performing stock operations.
- Viewing dashboard information.

### 5.2 System Context Diagram

```mermaid
flowchart LR
    USER["Application User"]

    subgraph SYSTEM["Inventory Management System"]
        APP["Inventory Management Application"]
    end

    DB[("PostgreSQL Database")]
    INFRA["AWS EC2 / Kubernetes Infrastructure"]

    USER <-->|"Web Interface"| APP
    APP <-->|"Database Operations"| DB
    INFRA --- APP
```

## 6. Major Communication Flows

### 6.1 Frontend Communication

The browser communicates with the application through HTTP/HTTPS.

The frontend sends API requests through Axios clients.

Nginx routes API requests to the corresponding backend service.

### 6.2 Authentication Flow

```mermaid
sequenceDiagram
    actor User
    participant Frontend
    participant Nginx
    participant Auth as Auth Service
    participant DB as PostgreSQL

    User->>Frontend: Enter credentials
    Frontend->>Nginx: POST /api/v1/auth/login
    Nginx->>Auth: Forward request
    Auth->>DB: Validate user credentials
    DB-->>Auth: Return user data
    Auth-->>Nginx: Authentication response
    Nginx-->>Frontend: Return response
    Frontend-->>User: Display result
```

### 6.3 Inventory Flow

```mermaid
sequenceDiagram
    actor User
    participant Frontend
    participant Nginx
    participant Inventory as Inventory Service
    participant DB as PostgreSQL

    User->>Frontend: Request product information
    Frontend->>Nginx: GET /api/v1/products
    Nginx->>Inventory: Forward API request
    Inventory->>DB: Retrieve product records
    DB-->>Inventory: Return product data
    Inventory-->>Nginx: API response
    Nginx-->>Frontend: Return product data
    Frontend-->>User: Display products
```

## 7. External and Internal Interfaces

### 7.1 API Interfaces

| Service | API Prefix | Internal Port |
|---|---|---:|
| Authentication | `/api/v1/auth` | 5001 |
| Inventory | `/api/v1` | 5002 |

### 7.2 Internal Communication

| Source | Destination | Protocol |
|---|---|---|
| Browser | Ingress | HTTP/HTTPS |
| Ingress | Frontend Service | HTTP |
| Frontend Nginx | Auth Service | HTTP |
| Frontend Nginx | Inventory Service | HTTP |
| Auth Service | PostgreSQL | PostgreSQL |
| Inventory Service | PostgreSQL | PostgreSQL |

## 8. Data Architecture Overview

The system uses a shared PostgreSQL database.

The database contains five primary entities:

| Entity | Purpose |
|---|---|
| User | Application user information |
| Product | Product information |
| Category | Product classification |
| Supplier | Supplier information |
| InventoryTransaction | Stock movement records |

Both backend services use Prisma Client to communicate with PostgreSQL.

Inventory operations that modify stock quantities use database transactions to maintain data consistency.

## 9. Deployment Architecture Overview

The application follows a container-based deployment model.

### 9.1 Container Components

| Container | Responsibility |
|---|---|
| Frontend | React application and Nginx |
| Auth Service | Authentication API |
| Inventory Service | Inventory API |
| PostgreSQL | Database |

### 9.2 Orchestration

Kubernetes manages application workloads through:

- Deployments for stateless application services.
- StatefulSet for PostgreSQL.
- Services for internal networking.
- ConfigMaps for non-sensitive configuration.
- Secrets for sensitive configuration.
- PersistentVolumeClaims for database storage.
- Ingress for external HTTP/HTTPS routing.

## 10. Security Overview

The architecture incorporates security across multiple layers.

**Authentication**
- JWT-based authentication.
- Backend token verification.
- Authorization checks for protected operations.

**Network Security**
- Public access through the application entry point.
- Internal Kubernetes Services for backend communication.
- PostgreSQL is not directly exposed publicly.

**Configuration Security**
- Kubernetes Secrets for sensitive values.
- Environment-based application configuration.
- No credentials committed to source control.

**Transport Security**
- HTTPS for public browser communication.
- TLS certificate configuration at the ingress layer.

## 11. Architecture Design Principles

1. Separation of concerns between frontend, backend and database.
2. Independent backend microservices.
3. Modular monorepo application structure.
4. Containerized application components.
5. Kubernetes-based workload orchestration.
6. Persistent database storage.
7. Internal service discovery.
8. Secure authentication and authorization.
9. Independent scaling of stateless services.
10. Maintainable and reusable application components.

---

**Document:** High-Level Design (HLD)

**System:** Inventory Management System

**Architecture Style:** Layered Architecture with Backend Microservices

**Primary Technologies:** React, Node.js, Express.js, PostgreSQL, Prisma, Docker and Kubernetes.
