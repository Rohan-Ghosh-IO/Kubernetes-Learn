# Inventory Management System — Kubernetes Architecture

## 1. Introduction

### 1.1 Purpose

This document describes the Kubernetes architecture for deploying and managing the Inventory Management System.

It covers the Kubernetes cluster topology, control plane, worker nodes, application workloads, Services, storage, configuration management and workload communication.

### 1.2 Kubernetes Objectives

- Orchestrate containerized application workloads.
- Manage application Pod lifecycles.
- Provide service discovery and internal networking.
- Support independent scaling of application services.
- Maintain application availability through workload controllers.
- Manage persistent database storage.
- Centralize application configuration and secrets.

---

## 2. Kubernetes Technology Stack

| Component | Technology | Responsibility |
|---|---|---|
| Cluster | KIND | Kubernetes cluster environment |
| Container Runtime | Containerd | Container execution |
| Cluster Administration | kubectl | Kubernetes resource management |
| Networking | KIND CNI / kindnet | Pod networking |
| DNS | CoreDNS | Service discovery |
| Workload Management | Deployments | Stateless application management |
| Database Workload | StatefulSet | Stateful application management |
| Service Discovery | Kubernetes Services | Stable network endpoints |
| Configuration | ConfigMaps | Non-sensitive configuration |
| Secret Management | Kubernetes Secrets | Sensitive configuration |
| Persistent Storage | PV / PVC | Database persistence |
| External Routing | Ingress | HTTP/HTTPS routing |

---

## 3. Kubernetes Cluster Architecture

### 3.1 Cluster Configuration

The cluster uses KIND (Kubernetes IN Docker), which runs Kubernetes nodes as Docker containers.

| Property | Configuration |
|---|---|
| Cluster Name | `tws-cluster` |
| Cluster Type | KIND |
| Kubernetes Version | v1.31.2 |
| Control Plane Nodes | 1 |
| Worker Nodes | 3 |
| Total Nodes | 4 |

### 3.2 Cluster Topology

```mermaid id="a7n3px"
flowchart TB
    ADMIN["Cluster Administrator"]
    KUBECTL["kubectl"]

    subgraph CLUSTER["KIND Cluster - tws-cluster"]
        subgraph CONTROL["Control Plane Node"]
            API["kube-apiserver"]
            ETCD["etcd"]
            SCHED["kube-scheduler"]
            CM["kube-controller-manager"]
        end

        subgraph WORKERS["Worker Nodes"]
            W1["Worker Node 1"]
            W2["Worker Node 2"]
            W3["Worker Node 3"]
        end
    end

    ADMIN --> KUBECTL
    KUBECTL --> API

    API --> ETCD
    API --> SCHED
    API --> CM

    API --> W1
    API --> W2
    API --> W3
```

### 3.3 Control Plane Components

| Component | Responsibility |
|---|---|
| kube-apiserver | Exposes the Kubernetes API |
| etcd | Stores cluster state and configuration |
| kube-scheduler | Assigns Pods to suitable worker nodes |
| kube-controller-manager | Maintains the desired cluster state |

The control plane manages the overall Kubernetes cluster and coordinates workload scheduling and resource management.

### 3.4 Worker Node Components

Worker nodes execute application workloads.

| Component | Responsibility |
|---|---|
| kubelet | Communicates with the API server and manages Pods |
| kube-proxy | Implements Service networking rules |
| Container Runtime | Executes application containers |
| Pods | Host application containers |

---

## 4. Namespace Architecture

### 4.1 Application Namespace

The Inventory Management System uses a dedicated namespace:

`inventory-system`

A namespace provides logical isolation and groups related application resources.

### 4.2 Namespace Resources

The namespace contains application-related resources:

- Frontend Deployment.
- Authentication Deployment.
- Inventory Deployment.
- PostgreSQL StatefulSet.
- Kubernetes Services.
- ConfigMaps.
- Secrets.
- PersistentVolumeClaims.
- Ingress resources.

### 4.3 Namespace Architecture Diagram

```mermaid id="b2n8qx"
flowchart TB
    CLUSTER["Kubernetes Cluster"]

    subgraph NS["Namespace: inventory-system"]
        FE["Frontend Deployment"]
        AUTH["Auth Deployment"]
        INV["Inventory Deployment"]
        DB["PostgreSQL StatefulSet"]

        FES["Frontend Service"]
        AS["Auth Service"]
        IS["Inventory Service"]
        DBS["PostgreSQL Service"]

        CONFIG["ConfigMaps"]
        SECRET["Secrets"]
        PVC["PersistentVolumeClaim"]
        ING["Ingress"]
    end

    CLUSTER --> NS
```

---

## 5. Application Workload Architecture

Kubernetes workloads manage the application containers and their desired state.

### 5.1 Frontend Deployment

**Application:** React + Nginx

**Container Port:** 80

**Kubernetes Resource:** Deployment

Responsibilities:

- Run the frontend container.
- Serve React production assets.
- Handle API reverse proxy requests.
- Maintain the desired number of frontend Pods.

### 5.2 Authentication Deployment

**Application:** Node.js + Express

**Container Port:** 5001

**Kubernetes Resource:** Deployment

Responsibilities:

- Run the authentication microservice.
- Process login and registration requests.
- Validate authentication tokens.
- Communicate with PostgreSQL.

### 5.3 Inventory Deployment

**Application:** Node.js + Express

**Container Port:** 5002

**Kubernetes Resource:** Deployment

Responsibilities:

- Run the inventory microservice.
- Process product operations.
- Manage suppliers and categories.
- Process inventory transactions.
- Communicate with PostgreSQL.

### 5.4 PostgreSQL StatefulSet

**Application:** PostgreSQL 15

**Container Port:** 5432

**Kubernetes Resource:** StatefulSet

Responsibilities:

- Run the PostgreSQL database.
- Maintain stable workload identity.
- Mount persistent storage.
- Store application data.

A StatefulSet provides stable Pod identity and storage association. PersistentVolumeClaims provide the storage interface.

### 5.5 Workload Architecture Diagram

```mermaid id="m9x4pz"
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

### 6.1 Purpose of Services

Kubernetes Pods are replaceable and their IP addresses can change.

Services provide stable network endpoints for accessing application Pods.

### 6.2 Application Services

| Service | Type | Port | Target Port |
|---|---|---:|---:|
| `frontend-service` | ClusterIP | 80 | 80 |
| `auth-service` | ClusterIP | 5001 | 5001 |
| `inventory-service` | ClusterIP | 5002 | 5002 |
| `postgres-service` | ClusterIP | 5432 | 5432 |

The Service type `ClusterIP` provides internal cluster access.

External access to the frontend is handled through the Ingress architecture.

### 6.3 Service Communication Diagram

```mermaid id="d8m3qx"
flowchart TB
    INGRESS["Ingress Controller"]

    FE_SVC["frontend-service"]
    AUTH_SVC["auth-service"]
    INV_SVC["inventory-service"]
    DB_SVC["postgres-service"]

    FE_POD["Frontend Pod"]
    AUTH_POD["Auth Pod"]
    INV_POD["Inventory Pod"]
    DB_POD["PostgreSQL Pod"]

    INGRESS --> FE_SVC
    FE_SVC --> FE_POD

    FE_POD --> AUTH_SVC
    FE_POD --> INV_SVC

    AUTH_SVC --> AUTH_POD
    INV_SVC --> INV_POD

    AUTH_POD --> DB_SVC
    INV_POD --> DB_SVC
    DB_SVC --> DB_POD
```

---

## 7. Configuration Management

Kubernetes separates application configuration from container images.

### 7.1 ConfigMaps

ConfigMaps store non-sensitive configuration.

Examples:

- Application environment.
- Service URLs.
- Non-sensitive runtime configuration.
- Application-specific settings.

### 7.2 Secrets

Kubernetes Secrets store sensitive configuration.

Examples:

- PostgreSQL username and password.
- JWT signing secret.
- External API credentials.

Sensitive information should not be hardcoded in container images or committed to Git.

### 7.3 Configuration Architecture

```mermaid id="z8n2qx"
flowchart TB
    CONFIG["ConfigMap"]
    SECRET["Kubernetes Secret"]

    FE["Frontend Pod"]
    AUTH["Auth Pod"]
    INV["Inventory Pod"]
    DB["PostgreSQL Pod"]

    CONFIG --> FE
    CONFIG --> AUTH
    CONFIG --> INV

    SECRET --> AUTH
    SECRET --> INV
    SECRET --> DB
```

The exact configuration keys and environment variable names are defined by the application deployment manifests.

---

## 8. Persistent Storage Architecture

### 8.1 Storage Requirements

PostgreSQL requires persistent storage to retain database files independently of the database Pod lifecycle.

### 8.2 Storage Components

| Component | Responsibility |
|---|---|
| PersistentVolume | Represents available storage |
| PersistentVolumeClaim | Requests persistent storage |
| StorageClass | Defines dynamic storage provisioning |
| Volume Mount | Makes storage accessible inside the container |

### 8.3 Database Storage Flow

```mermaid id="r8x2qx"
flowchart TB
    STS["PostgreSQL StatefulSet"]
    POD["PostgreSQL Pod"]
    PVC["PersistentVolumeClaim"]
    PV["PersistentVolume"]
    DATA[("PostgreSQL Data")]

    STS --> POD
    POD --> PVC
    PVC --> PV
    PV --> DATA
```

The actual volume provisioning and reclaim behavior depend on the configured storage provisioner and PersistentVolume policy.

---

## 9. Ingress Architecture

### 9.1 Ingress Responsibilities

Ingress provides HTTP/HTTPS routing from outside the cluster to internal Kubernetes Services.

The Ingress Controller implements the routing rules defined by Ingress resources.

### 9.2 Application Routing

The frontend is the external application entry point.

```text
External Request
       |
       v
Ingress Controller
       |
       v
frontend-service
       |
       v
Frontend Pod
       |
       v
Nginx Reverse Proxy
       |
       +---- /api/v1/auth/* ----> auth-service:5001
       |
       +---- /api/v1/* ---------> inventory-service:5002
```

Ingress handles external traffic routing, while Nginx handles internal application API routing.

---

## 10. Kubernetes DNS and Service Discovery

### 10.1 CoreDNS

CoreDNS provides DNS-based service discovery inside the Kubernetes cluster.

It resolves Kubernetes Service names to their corresponding cluster network addresses.

### 10.2 Service DNS Names

Example internal DNS names:

```text
frontend-service.inventory-system.svc.cluster.local

auth-service.inventory-system.svc.cluster.local

inventory-service.inventory-system.svc.cluster.local

postgres-service.inventory-system.svc.cluster.local
```

Applications use these stable Service names rather than individual Pod IP addresses.

---

## 11. Health Checks and Workload Reliability

Kubernetes supports container health monitoring through probes.

### 11.1 Liveness Probe

Determines whether a container is functioning correctly.

When a liveness probe fails repeatedly, Kubernetes can restart the affected container.

### 11.2 Readiness Probe

Determines whether a container is ready to receive traffic.

A Pod that is not ready is excluded from the Service's eligible endpoints.

### 11.3 Startup Probe

Provides additional startup time for applications that require longer initialization.

### 11.4 Health Check Design

| Application | Health Endpoint |
|---|---|
| Authentication | `/api/v1/health` |
| Inventory | `/api/v1/health` |
| Inventory Readiness | `/api/v1/readiness` |
| Frontend | HTTP response from `/` |

The probe configuration should use the appropriate HTTP paths, ports and initial delays for each application.

---

## 12. Scaling and Resource Management

### 12.1 Horizontal Scaling

Kubernetes Deployments support changing the number of application replicas.

Stateless application workloads can be scaled independently:

- Frontend.
- Authentication Service.
- Inventory Service.

PostgreSQL requires a database-aware scaling strategy rather than simply increasing replicas of a single-writer database StatefulSet.

### 12.2 Resource Requests and Limits

Kubernetes supports resource requests and limits for each container.

| Resource | Purpose |
|---|---|
| CPU Request | Minimum CPU scheduling requirement |
| CPU Limit | Maximum CPU usage |
| Memory Request | Memory scheduling requirement |
| Memory Limit | Maximum memory usage |

Resource settings help manage the limited compute capacity available to the EC2 host.

---

## 13. Kubernetes Security

### 13.1 Namespace Isolation

Application resources are grouped within the `inventory-system` namespace.

### 13.2 Secret Management

Sensitive values are stored in Kubernetes Secrets rather than directly in application manifests or container images.

### 13.3 Network Exposure

| Component | Exposure |
|---|---|
| Frontend | Through Ingress |
| Auth Service | Internal ClusterIP |
| Inventory Service | Internal ClusterIP |
| PostgreSQL | Internal ClusterIP |

### 13.4 Workload Security

Security responsibilities include:

- Restricting unnecessary container privileges.
- Using trusted container images.
- Managing application secrets securely.
- Restricting network exposure.
- Applying suitable resource limits.
- Controlling Kubernetes permissions through RBAC.

---

## 14. Kubernetes Architecture Design Principles

1. Use a dedicated application namespace.
2. Use Deployments for stateless services.
3. Use StatefulSet for PostgreSQL.
4. Use Services for stable internal communication.
5. Use ConfigMaps for non-sensitive configuration.
6. Use Secrets for sensitive configuration.
7. Use PersistentVolumeClaims for database storage.
8. Use Ingress for external HTTP/HTTPS routing.
9. Use CoreDNS for internal service discovery.
10. Use readiness and liveness probes for application health.
11. Define appropriate resource requests and limits.
12. Keep database access internal to the cluster.

---

**Document:** Kubernetes Architecture

**System:** Inventory Management System

**Cluster:** KIND — `tws-cluster`

**Workload Architecture:** Deployments, StatefulSet, Services, Ingress and Persistent Storage.
