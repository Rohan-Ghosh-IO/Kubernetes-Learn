# Inventory Management System — Deployment Architecture

## 1. Introduction

### 1.1 Purpose

This document describes the deployment architecture of the Inventory Management System.

It explains how application source code is packaged into Docker images, how container images are deployed to Kubernetes workloads, and how application components communicate within the cluster.

### 1.2 Deployment Objectives

- Package application components into Docker images.
- Deploy frontend and backend services independently.
- Manage application workloads through Kubernetes.
- Provide stable internal service communication.
- Maintain persistent database storage.
- Expose the frontend through an external entry point.
- Support application configuration and secret management.
- Enable controlled scaling and workload management.

---

## 2. Deployment Technology Stack

| Component | Technology | Responsibility |
|---|---|---|
| Source Code | Git | Application source management |
| Container Build | Docker | Build application images |
| Frontend Runtime | Nginx | Serve frontend and proxy APIs |
| Backend Runtime | Node.js | Execute backend services |
| Database | PostgreSQL 15 | Relational data storage |
| Orchestration | Kubernetes | Manage workloads |
| Cluster | KIND | Kubernetes environment |
| Workload Management | Deployments | Manage stateless services |
| Database Workload | StatefulSet | Manage PostgreSQL |
| Networking | Kubernetes Services | Internal communication |
| External Routing | Ingress | External application access |
| Configuration | ConfigMaps and Secrets | Runtime configuration |
| Persistence | PV and PVC | Database storage |

---

## 3. Deployment Architecture Overview

The application follows a container-based deployment model.

The frontend, authentication service and inventory service are packaged into separate Docker images.

PostgreSQL runs as a separate database workload.

Kubernetes manages these application components through workloads and Services.

### 3.1 High-Level Deployment Diagram

```mermaid
flowchart TB
    USER["User / Browser"]
    INTERNET["Internet"]
    PUBLIC["Public IP / Domain"]

    subgraph INFRA["AWS EC2 - Ubuntu"]
        DOCKER["Docker Engine"]

        subgraph CLUSTER["KIND Kubernetes Cluster"]
            ING["Ingress Controller"]

            subgraph NS["inventory-system Namespace"]
                FE_SVC["Frontend Service"]
                FE["Frontend Pod"]
                NGINX["Nginx + React"]

                AUTH_SVC["Auth Service"]
                AUTH["Auth Pod"]

                INV_SVC["Inventory Service"]
                INV["Inventory Pod"]

                DB_SVC["PostgreSQL Service"]
                DB["PostgreSQL Pod"]
                PVC["PersistentVolumeClaim"]
            end
        end
    end

    USER --> INTERNET
    INTERNET --> PUBLIC
    PUBLIC --> ING

    ING --> FE_SVC
    FE_SVC --> FE
    FE --> NGINX

    NGINX --> AUTH_SVC
    NGINX --> INV_SVC

    AUTH_SVC --> AUTH
    INV_SVC --> INV

    AUTH --> DB_SVC
    INV --> DB_SVC
    DB_SVC --> DB
    DB --> PVC
```

### 3.2 Deployment Components

| Component | Deployment Responsibility |
|---|---|
| Frontend | Serves the React application |
| Authentication Service | Handles authentication APIs |
| Inventory Service | Handles inventory APIs |
| PostgreSQL | Stores application data |
| Ingress Controller | Handles external HTTP/HTTPS routing |
| Kubernetes Services | Provide stable internal endpoints |
| Persistent Storage | Retains database files |

---

## 4. Container Image Architecture

### 4.1 Application Images

Each application component has its own container image.

| Image | Base Image | Application |
|---|---|---|
| `inventory-frontend` | Nginx Alpine | React frontend |
| `inventory-auth` | Node.js Alpine | Authentication service |
| `inventory-service` | Node.js Alpine | Inventory service |
| `postgres:15-alpine` | PostgreSQL Alpine | Database |

### 4.2 Frontend Image

The frontend image uses a multi-stage Docker build.

**Builder stage:**

- Uses Node.js.
- Installs dependencies.
- Builds the React application.
- Generates production static assets.

**Production stage:**

- Uses Nginx.
- Copies production frontend assets.
- Includes the Nginx reverse proxy configuration.
- Serves the application on port 80.

### 4.3 Backend Images

Authentication and Inventory use independent multi-stage Docker builds.

**Builder stage:**

- Installs Node.js dependencies.
- Generates Prisma Client.
- Compiles TypeScript.
- Generates production application artifacts.

**Production stage:**

- Uses the Node.js runtime.
- Installs production dependencies.
- Copies compiled application files.
- Runs the corresponding backend service.

### 4.4 Image Build Architecture

```mermaid
flowchart TB
    SOURCE["Application Source Code"]

    subgraph FRONTEND["Frontend Build"]
        FB["Node.js Builder"]
        FA["React Production Assets"]
        FI["Nginx Frontend Image"]
        FB --> FA
        FA --> FI
    end

    subgraph AUTH["Authentication Build"]
        AB["Node.js Builder"]
        AA["Auth Compiled Artifacts"]
        AI["Auth Production Image"]
        AB --> AA
        AA --> AI
    end

    subgraph INVENTORY["Inventory Build"]
        IB["Node.js Builder"]
        IA["Inventory Compiled Artifacts"]
        II["Inventory Production Image"]
        IB --> IA
        IA --> II
    end

    SOURCE --> FB
    SOURCE --> AB
    SOURCE --> IB
```

---

## 5. Kubernetes Deployment Architecture

### 5.1 Application Namespace

All application workloads are grouped under:

`inventory-system`

This namespace logically separates application resources from unrelated cluster workloads.

### 5.2 Workload Mapping

| Application | Kubernetes Resource | Container Port |
|---|---|---:|
| Frontend | Deployment | 80 |
| Authentication | Deployment | 5001 |
| Inventory | Deployment | 5002 |
| PostgreSQL | StatefulSet | 5432 |

### 5.3 Deployment Responsibilities

**Frontend Deployment**

- Runs the React and Nginx container.
- Serves static application files.
- Routes API requests to backend Services.

**Authentication Deployment**

- Runs the Auth microservice.
- Handles registration and login requests.
- Communicates with PostgreSQL.

**Inventory Deployment**

- Runs the Inventory microservice.
- Processes inventory operations.
- Communicates with PostgreSQL.

**PostgreSQL StatefulSet**

- Runs the PostgreSQL database.
- Maintains stable workload identity.
- Uses persistent storage for database files.

### 5.4 Workload Deployment Diagram

```mermaid
flowchart TB
    subgraph NS["inventory-system Namespace"]
        subgraph FRONTEND["Frontend"]
            FD["Frontend Deployment"]
            FP["Frontend Pod"]
        end

        subgraph AUTH["Authentication"]
            AD["Auth Deployment"]
            AP["Auth Pod"]
        end

        subgraph INVENTORY["Inventory"]
            ID["Inventory Deployment"]
            IP["Inventory Pod"]
        end

        subgraph DATABASE["Database"]
            STS["PostgreSQL StatefulSet"]
            DP["PostgreSQL Pod"]
            PVC["PersistentVolumeClaim"]
        end

        FD --> FP
        AD --> AP
        ID --> IP
        STS --> DP
        DP --> PVC
    end
```

---

## 6. Kubernetes Service Architecture

Kubernetes Services provide stable internal endpoints for application workloads.

| Service | Type | Port | Target |
|---|---|---:|---|
| `frontend-service` | ClusterIP | 80 | Frontend Pods |
| `auth-service` | ClusterIP | 5001 | Auth Pods |
| `inventory-service` | ClusterIP | 5002 | Inventory Pods |
| `postgres-service` | ClusterIP | 5432 | PostgreSQL Pod |

Services use label selectors to identify their target Pods.

The backend services use internal Kubernetes DNS names for communication.

---

## 7. Configuration and Secret Deployment

### 7.1 ConfigMaps

ConfigMaps provide non-sensitive application configuration.

Examples:

- Application environment.
- Internal service configuration.
- Non-sensitive runtime settings.

### 7.2 Secrets

Kubernetes Secrets provide sensitive configuration.

Examples:

- Database credentials.
- JWT signing secret.
- Third-party API credentials.

### 7.3 Environment Configuration

Application containers receive their runtime configuration through environment variables.

Examples include:

| Variable | Purpose |
|---|---|
| `NODE_ENV` | Application environment |
| `PORT_AUTH` | Auth service port |
| `PORT_INVENTORY` | Inventory service port |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | JWT signing secret |
| `FRONTEND_URL` | Frontend origin configuration |

Sensitive values should be supplied securely and excluded from source control.

---

## 8. Database Deployment and Persistence

PostgreSQL runs as a StatefulSet with persistent storage.

### 8.1 Storage Architecture

The database storage architecture consists of:

- PostgreSQL StatefulSet.
- PostgreSQL Pod.
- PersistentVolumeClaim.
- PersistentVolume.
- PostgreSQL data directory.

### 8.2 Storage Diagram

```mermaid
flowchart TB
    STS["PostgreSQL StatefulSet"]
    POD["PostgreSQL Pod"]
    PVC["PersistentVolumeClaim"]
    PV["PersistentVolume"]
    DATA[("PostgreSQL Database Files")]

    STS --> POD
    POD --> PVC
    PVC --> PV
    PV --> DATA
```

The persistent volume separates database data from the lifecycle of the database container.

The actual persistence behavior depends on the storage provisioner and volume reclaim policy.

### 8.3 Database Connectivity

Both backend microservices connect to PostgreSQL through the internal database Service.

```text
Auth Service
     |
     v
postgres-service:5432
     |
     v
PostgreSQL Pod


Inventory Service
     |
     v
postgres-service:5432
     |
     v
PostgreSQL Pod
```

Prisma Client handles database operations within each backend service.

---

## 9. External Application Deployment

### 9.1 External Entry Point

The frontend is exposed through a Kubernetes Ingress Controller.

The external application traffic flow is:

```text
Browser
   |
   v
Public IP / Domain
   |
   v
AWS EC2
   |
   v
Ingress Controller
   |
   v
frontend-service
   |
   v
Frontend Pod
```

### 9.2 Ingress Routing

Ingress forwards external requests to the frontend Service.

The frontend Nginx server then routes API requests internally.

```text
External Request
       |
       v
Ingress Controller
       |
       v
Frontend Service
       |
       v
Frontend Nginx
       |
       +---- /api/v1/auth/* ----> auth-service:5001
       |
       +---- /api/v1/* ---------> inventory-service:5002
```

### 9.3 HTTPS Architecture

Public browser communication uses HTTPS.

TLS termination is handled through the configured ingress TLS endpoint.

The certificate and private key are provided through Kubernetes TLS Secret configuration.

---

## 10. Application Deployment Flow

### 10.1 Container Deployment Lifecycle

```mermaid
flowchart TB
    SOURCE["Application Source Code"]
    BUILD["Docker Image Build"]
    IMAGE["Application Container Images"]
    K8S["Kubernetes Deployment Configuration"]
    POD["Application Pods"]
    SVC["Kubernetes Services"]
    ING["Ingress Controller"]
    USER["External Users"]

    SOURCE --> BUILD
    BUILD --> IMAGE
    IMAGE --> K8S
    K8S --> POD
    POD --> SVC
    SVC --> ING
    ING --> USER
```

### 10.2 Deployment Responsibilities

| Layer | Responsibility |
|---|---|
| Source Code | Application implementation |
| Docker Build | Creates container images |
| Container Images | Package application runtime |
| Kubernetes Workloads | Manage application Pods |
| Kubernetes Services | Provide stable network endpoints |
| Ingress | Handle external application routing |
| Persistent Storage | Maintain database files |

---

## 11. Workload Health and Availability

Kubernetes provides workload health management through container probes and workload controllers.

### 11.1 Health Probes

| Probe | Purpose |
|---|---|
| Liveness | Determines whether a container should be restarted |
| Readiness | Determines whether a Pod can receive traffic |
| Startup | Allows sufficient application initialization time |

### 11.2 Application Health Endpoints

| Application | Endpoint |
|---|---|
| Authentication | `/api/v1/health` |
| Inventory | `/api/v1/health` |
| Inventory Readiness | `/api/v1/readiness` |
| Frontend | `/` |

Probe configuration uses the appropriate application port, endpoint and timing values.

### 11.3 Workload Availability

Kubernetes Deployments maintain the desired number of application replicas.

When a managed Pod fails, the workload controller can create a replacement Pod.

Persistent database storage protects database files from normal database Pod replacement, subject to storage configuration.

---

## 12. Resource Management and Scaling

### 12.1 Resource Allocation

Application containers define CPU and memory requests and limits.

| Resource | Purpose |
|---|---|
| CPU Request | Scheduling requirement |
| CPU Limit | Maximum CPU usage |
| Memory Request | Memory scheduling requirement |
| Memory Limit | Maximum memory usage |

### 12.2 Application Scaling

Stateless workloads can be scaled independently using Kubernetes Deployments.

Examples:

- Frontend replicas.
- Authentication replicas.
- Inventory replicas.

PostgreSQL requires database-aware scaling and consistency considerations.

A single PostgreSQL StatefulSet should not be scaled like a stateless web application.

---

## 13. Deployment Security

### 13.1 Image Security

- Use trusted base images.
- Keep dependencies updated.
- Avoid embedding secrets in images.
- Use production runtime images.
- Apply container resource restrictions.

### 13.2 Kubernetes Security

- Use a dedicated namespace.
- Keep backend Services internal.
- Store sensitive configuration in Secrets.
- Restrict access through RBAC.
- Apply appropriate Pod security settings.

### 13.3 Network Security

- Expose only the required external entry point.
- Keep PostgreSQL private.
- Restrict administrative access.
- Use HTTPS for public traffic.

---

## 14. Deployment Architecture Design Principles

1. Build independent Docker images for application services.
2. Use Kubernetes Deployments for stateless services.
3. Use StatefulSet for PostgreSQL.
4. Use Services for stable internal communication.
5. Use Ingress for external HTTP/HTTPS access.
6. Use ConfigMaps for non-sensitive configuration.
7. Use Secrets for sensitive configuration.
8. Use persistent storage for database files.
9. Configure appropriate health probes.
10. Apply resource requests and limits.
11. Keep backend and database access internal.
12. Separate application packaging from workload orchestration.

---

**Document:** Deployment Architecture

**System:** Inventory Management System

**Deployment Model:** Docker Containerization with Kubernetes Orchestration

**Purpose:** Describe image packaging, workload deployment, application routing, configuration and persistent storage.
