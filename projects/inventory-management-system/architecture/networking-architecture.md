# Inventory Management System — Networking Architecture

## 1. Introduction

### 1.1 Purpose

This document describes the networking architecture of the Inventory Management System.

It explains how external users access the application, how traffic enters the Kubernetes cluster, how application components communicate internally, and how Kubernetes Services and DNS provide service discovery.

### 1.2 Networking Objectives

- Provide controlled external access to the application.
- Route HTTP/HTTPS traffic through a centralized entry point.
- Enable communication between frontend and backend services.
- Provide stable internal service endpoints.
- Support DNS-based service discovery.
- Keep backend services and the database internally accessible.
- Separate external routing from internal application routing.

---

## 2. Networking Technology Stack

| Component | Technology | Responsibility |
|---|---|---|
| Cloud Networking | AWS VPC | Cloud network isolation |
| Network Security | EC2 Security Groups | Traffic access control |
| Host Networking | Ubuntu Networking | Host connectivity |
| Container Networking | Docker Network | KIND node connectivity |
| Cluster Networking | KIND / kindnet | Kubernetes Pod networking |
| Service Networking | Kubernetes Services | Stable application endpoints |
| DNS | CoreDNS | Internal service discovery |
| External Routing | Kubernetes Ingress | HTTP/HTTPS routing |
| Reverse Proxy | Nginx | Frontend and API routing |
| Transport Security | TLS | Encrypted external communication |

---

## 3. Network Architecture Overview

The application uses multiple networking layers.

1. External network: Connects users to the AWS EC2 host.
2. Infrastructure network: Connects Docker and KIND cluster nodes.
3. Kubernetes network: Enables communication between Pods and Services.
4. Application network: Routes frontend requests to backend microservices.
5. Database network: Provides internal communication with PostgreSQL.

### 3.1 High-Level Network Diagram

```mermaid
flowchart TB
    USER["User / Browser"]
    INTERNET["Internet"]
    DNS["Public DNS"]
    PUBLIC["EC2 Public IP"]

    subgraph AWS["AWS Infrastructure"]
        SG["EC2 Security Group"]
        EC2["EC2 - Ubuntu"]
        DOCKER["Docker Network"]

        subgraph K8S["KIND Kubernetes Cluster"]
            ING["Ingress Controller"]

            subgraph APP["Application Namespace"]
                FE_SVC["Frontend Service"]
                FE["Frontend Pod"]
                NGINX["Nginx Reverse Proxy"]

                AUTH_SVC["Auth Service"]
                AUTH["Auth Pod"]

                INV_SVC["Inventory Service"]
                INV["Inventory Pod"]

                DB_SVC["PostgreSQL Service"]
                DB["PostgreSQL Pod"]
            end

            COREDNS["CoreDNS"]
        end
    end

    USER --> INTERNET
    INTERNET --> DNS
    DNS --> PUBLIC
    PUBLIC --> SG
    SG --> EC2
    EC2 --> DOCKER
    DOCKER --> ING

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

    COREDNS -.-> FE_SVC
    COREDNS -.-> AUTH_SVC
    COREDNS -.-> INV_SVC
    COREDNS -.-> DB_SVC
```

---

## 4. External Network Architecture

### 4.1 External Traffic Entry

Users access the application through a public IP address or domain name.

The external traffic flow is:

```text
User Browser
     |
     v
Internet
     |
     v
Public DNS Resolution
     |
     v
AWS EC2 Public Endpoint
     |
     v
EC2 Security Group
     |
     v
Kubernetes Ingress Entry Point
```

### 4.2 Public DNS

A domain name provides a human-readable address for the application.

DNS records resolve the domain name to the public application endpoint.

Example:

```text
inventory.example.com
          |
          v
     Public DNS
          |
          v
     EC2 Public IP
```

The DNS record type and target depend on the external endpoint configuration.

### 4.3 AWS Security Group

The EC2 Security Group controls inbound and outbound traffic at the instance network interface.

| Port | Protocol | Purpose |
|---:|---|---|
| 22 | TCP | SSH administration |
| 80 | TCP | HTTP |
| 443 | TCP | HTTPS |

Backend application ports and PostgreSQL should not be exposed directly to the public internet.

The Kubernetes API server port should also be restricted to authorized administration sources.

---

## 5. Infrastructure and Container Networking

### 5.1 AWS VPC

The EC2 instance operates inside an AWS Virtual Private Cloud.

The VPC provides the cloud network boundary for the instance.

Its networking responsibilities include:

- Private IP addressing.
- Subnet connectivity.
- Routing.
- Security Group enforcement.
- Public internet connectivity through the configured network path.

### 5.2 Docker Networking

Docker provides the container networking environment used by KIND.

KIND creates Kubernetes nodes as Docker containers.

The Docker network enables communication between the KIND node containers.

### 5.3 KIND Node Networking

The Kubernetes cluster contains:

- One control-plane node.
- Three worker nodes.

The KIND node containers provide the underlying infrastructure for Kubernetes node networking.

### 5.4 Container Networking Diagram

```mermaid
flowchart TB
    EC2["EC2 Ubuntu Host"]
    DOCKER["Docker Engine"]

    subgraph NETWORK["Docker Network"]
        CP["Control Plane Container"]
        W1["Worker Node 1"]
        W2["Worker Node 2"]
        W3["Worker Node 3"]
    end

    EC2 --> DOCKER
    DOCKER --> CP
    DOCKER --> W1
    DOCKER --> W2
    DOCKER --> W3

    CP <-->|"Cluster Communication"| W1
    CP <-->|"Cluster Communication"| W2
    CP <-->|"Cluster Communication"| W3
```

---

## 6. Kubernetes Pod Networking

### 6.1 Pod Network

Kubernetes provides a networking model in which Pods can communicate using their Pod IP addresses.

Each Pod receives a cluster-internal IP address.

Pod IP addresses can change when Pods are replaced.

Applications should therefore use Kubernetes Services instead of relying on individual Pod IP addresses for stable communication.

### 6.2 Pod-to-Pod Communication

Backend services and other application Pods communicate through the Kubernetes cluster network.

The Pod network is implemented through the cluster's Container Network Interface (CNI).

### 6.3 Pod Networking Flow

```mermaid
flowchart LR
    FE["Frontend Pod"]
    AUTH["Auth Pod"]
    INV["Inventory Pod"]
    DB["PostgreSQL Pod"]

    FE --> AUTH
    FE --> INV

    AUTH --> DB
    INV --> DB
```

The actual communication path depends on the destination Service and Kubernetes networking configuration.

---

## 7. Kubernetes Service Networking

### 7.1 Purpose of Kubernetes Services

Kubernetes Pods are dynamic resources.

When Pods are replaced, their IP addresses may change.

Kubernetes Services provide stable virtual network endpoints for accessing application workloads.

### 7.2 Application Services

| Service | Type | Port | Target Port |
|---|---|---:|---:|
| `frontend-service` | ClusterIP | 80 | 80 |
| `auth-service` | ClusterIP | 5001 | 5001 |
| `inventory-service` | ClusterIP | 5002 | 5002 |
| `postgres-service` | ClusterIP | 5432 | 5432 |

All application Services use internal ClusterIP networking.

The frontend is exposed externally through the Ingress architecture.

### 7.3 Service Communication Diagram

```mermaid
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

### 7.4 Service Discovery

Services use label selectors to identify their target Pods.

This separates application communication from individual Pod lifecycle and IP address changes.

---

## 8. Kubernetes DNS Architecture

### 8.1 CoreDNS

CoreDNS provides DNS-based service discovery inside the Kubernetes cluster.

It resolves Kubernetes Service names into their corresponding internal network addresses.

### 8.2 Kubernetes Service DNS Format

The standard Service DNS format is:

```text
<service-name>.<namespace>.svc.cluster.local
```

### 8.3 Application DNS Names

For the `inventory-system` namespace:

```text
frontend-service.inventory-system.svc.cluster.local

auth-service.inventory-system.svc.cluster.local

inventory-service.inventory-system.svc.cluster.local

postgres-service.inventory-system.svc.cluster.local
```

### 8.4 DNS Resolution Flow

```mermaid
sequenceDiagram
    participant APP as Application Pod
    participant DNS as CoreDNS
    participant SVC as Kubernetes Service

    APP->>DNS: Resolve auth-service DNS
    DNS->>SVC: Resolve Service record
    SVC-->>DNS: Return Service address
    DNS-->>APP: Return DNS response
    APP->>SVC: Connect to Service endpoint
```

CoreDNS allows applications to use stable Service names rather than hardcoded Pod IP addresses.

---

## 9. Ingress Networking Architecture

### 9.1 Ingress Overview

Kubernetes Ingress defines external HTTP and HTTPS routing rules for Services inside the cluster.

An Ingress Controller implements these routing rules.

### 9.2 Ingress Responsibilities

- Receive external HTTP/HTTPS requests.
- Route requests based on hostnames and paths.
- Forward requests to the appropriate Kubernetes Service.
- Support TLS termination.
- Provide a centralized external application entry point.

### 9.3 Ingress Routing

The frontend is the main external application entry point.

```text
External Browser Request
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

### 9.4 Ingress and Nginx Responsibilities

Ingress and Nginx perform separate routing operations.

| Component | Responsibility |
|---|---|
| Ingress Controller | Routes external traffic to frontend Service |
| Frontend Nginx | Serves frontend files and routes API requests |
| Auth Service | Processes authentication APIs |
| Inventory Service | Processes inventory APIs |

Ingress handles external cluster routing.

Nginx handles application-level reverse proxy routing from the frontend Pod to backend Services.

---

## 10. Nginx Reverse Proxy Architecture

### 10.1 Nginx Responsibilities

Nginx runs inside the frontend container.

It performs two primary functions:

1. Serves the compiled React frontend.
2. Routes API requests to the corresponding backend Kubernetes Service.

### 10.2 API Routing Rules

Authentication requests:

```text
/api/v1/auth/*
        |
        v
auth-service:5001
```

Inventory requests:

```text
/api/v1/*
        |
        v
inventory-service:5002
```

### 10.3 Routing Priority

The authentication-specific Nginx location uses a more specific path match than the general API location.

Therefore, authentication requests are routed to the Auth Service instead of the Inventory Service.

### 10.4 Reverse Proxy Flow

```mermaid
flowchart TB
    BROWSER["Browser"]
    INGRESS["Ingress Controller"]
    FE["Frontend Service"]
    NGINX["Frontend Nginx"]

    AUTH["auth-service:5001"]
    INV["inventory-service:5002"]

    BROWSER --> INGRESS
    INGRESS --> FE
    FE --> NGINX

    NGINX -->|"/api/v1/auth/*"| AUTH
    NGINX -->|"/api/v1/*"| INV
```

The original API request path is preserved when Nginx forwards requests to backend services.

---

## 11. Complete Application Traffic Flow

### 11.1 Frontend Traffic

```text
Browser
   |
   v
Internet
   |
   v
Public IP / Domain
   |
   v
EC2 Security Group
   |
   v
Kubernetes Ingress Controller
   |
   v
frontend-service
   |
   v
Frontend Pod
   |
   v
Nginx
   |
   v
React Static Assets
```

### 11.2 Authentication Traffic

```text
Browser
   |
   v
Ingress Controller
   |
   v
Frontend Service
   |
   v
Frontend Pod / Nginx
   |
   v
auth-service:5001
   |
   v
Auth Pod
   |
   v
PostgreSQL Service
   |
   v
PostgreSQL Pod
```

### 11.3 Inventory Traffic

```text
Browser
   |
   v
Ingress Controller
   |
   v
Frontend Service
   |
   v
Frontend Pod / Nginx
   |
   v
inventory-service:5002
   |
   v
Inventory Pod
   |
   v
PostgreSQL Service
   |
   v
PostgreSQL Pod
```

---

## 12. Network Security

### 12.1 External Network Security

- Restrict inbound access using AWS Security Groups.
- Expose only required public application ports.
- Restrict SSH access to trusted sources.
- Use HTTPS for public browser communication.

### 12.2 Internal Network Security

- Keep backend Services internal.
- Keep PostgreSQL inaccessible from public networks.
- Use controlled Service-to-Service communication.
- Apply Kubernetes NetworkPolicies where supported by the CNI.

### 12.3 TLS Architecture

Public browser traffic uses HTTPS.

TLS termination takes place at the configured external ingress endpoint.

The TLS certificate and private key are provided through the ingress TLS configuration and Kubernetes Secret.

### 12.4 Network Exposure Matrix

| Component | Exposure | Purpose |
|---|---|---|
| Ingress Controller | External entry point | Application access |
| Frontend Service | Cluster internal | Frontend routing |
| Auth Service | Cluster internal | Authentication API |
| Inventory Service | Cluster internal | Inventory API |
| PostgreSQL Service | Cluster internal | Database access |
| CoreDNS | Cluster internal | DNS resolution |

---

## 13. Network Ports and Protocols

| Component | Port | Protocol | Network Scope |
|---|---:|---|---|
| SSH | 22 | TCP | Administrative |
| HTTP | 80 | TCP | External |
| HTTPS | 443 | TCP | External |
| Auth Service | 5001 | TCP | Internal |
| Inventory Service | 5002 | TCP | Internal |
| PostgreSQL | 5432 | TCP | Internal |
| Kubernetes API | 6443 | TCP | Cluster administration |
| DNS | 53 | UDP/TCP | Cluster internal |

The actual host-level port mappings depend on the KIND configuration and external ingress implementation.

---

## 14. Networking Design Principles

1. Use a centralized external application entry point.
2. Keep backend Services internal to Kubernetes.
3. Keep PostgreSQL private.
4. Use Kubernetes Services for stable endpoints.
5. Use CoreDNS for service discovery.
6. Separate Ingress routing from Nginx reverse proxy routing.
7. Use HTTPS for public communication.
8. Restrict external access through AWS Security Groups.
9. Avoid depending on individual Pod IP addresses.
10. Apply network policies where supported by the cluster networking implementation.

---

**Document:** Networking Architecture

**System:** Inventory Management System

**Networking Model:** External Routing, Kubernetes Service Networking, DNS and Nginx Reverse Proxy.

**Purpose:** Describe external traffic, internal communication, service discovery and network security.
