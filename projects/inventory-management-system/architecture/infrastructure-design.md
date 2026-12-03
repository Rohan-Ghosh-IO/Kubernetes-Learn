# Inventory Management System — Infrastructure Design

## 1. Introduction

### 1.1 Purpose

This document describes the infrastructure architecture required to host and operate the Inventory Management System.

It covers the computing environment, operating system, container runtime, Kubernetes cluster infrastructure, network connectivity and infrastructure-level security.

### 1.2 Infrastructure Objectives

- Provide a consistent environment for application deployment.
- Host containerized application components.
- Provide Kubernetes-based container orchestration.
- Enable internal communication between application workloads.
- Support persistent database storage.
- Provide controlled external application access.
- Maintain an infrastructure design that is cost-conscious and suitable for a learning environment.

---

## 2. Infrastructure Technology Stack

| Layer | Technology | Responsibility |
|---|---|---|
| Cloud Infrastructure | AWS | Cloud computing platform |
| Compute | EC2 | Virtual machine |
| Operating System | Ubuntu | Host operating system |
| Container Runtime | Docker | Container execution |
| Container Orchestration | Kubernetes | Workload management |
| Cluster Distribution | KIND | Local Kubernetes cluster |
| Container Networking | Docker Network | KIND node connectivity |
| Application Networking | Kubernetes Networking | Pod and Service communication |
| Persistent Storage | Kubernetes PV/PVC | Database persistence |
| External Access | Public IP / Domain | Application entry point |

---

## 3. AWS Infrastructure Architecture

### 3.1 AWS EC2

Amazon EC2 provides the virtual machine infrastructure that hosts the Kubernetes learning environment.

| Property | Configuration |
|---|---|
| Cloud Provider | AWS |
| Service | EC2 |
| Region | Mumbai (`ap-south-1`) |
| Operating System | Ubuntu 26.04 LTS |
| CPU Architecture | 2 vCPUs |
| Memory | Approximately 3.7 GiB |
| Root Storage | 30 GB EBS |
| Container Runtime | Docker |

The EC2 instance acts as the host machine for Docker and the KIND Kubernetes cluster.

### 3.2 EC2 Infrastructure Responsibilities

- Hosts the Ubuntu operating system.
- Runs Docker Engine.
- Runs KIND cluster nodes as Docker containers.
- Provides the host environment for Kubernetes administration.
- Provides external network connectivity.
- Hosts the application deployment environment.

### 3.3 Infrastructure Architecture Diagram

```mermaid id="q3k5nx"
flowchart TB
    INTERNET["Internet"]
    AWS["Amazon Web Services"]

    subgraph EC2["EC2 Instance - Ubuntu"]
        OS["Ubuntu Operating System"]
        DOCKER["Docker Engine"]

        subgraph KIND["KIND Kubernetes Cluster"]
            CP["Control Plane Node"]
            W1["Worker Node 1"]
            W2["Worker Node 2"]
            W3["Worker Node 3"]
        end

        STORAGE["Host Storage"]
    end

    INTERNET --> AWS
    AWS --> EC2
    EC2 --> OS
    OS --> DOCKER

    DOCKER --> CP
    DOCKER --> W1
    DOCKER --> W2
    DOCKER --> W3

    DOCKER --> STORAGE
```

---

## 4. Host Operating System Architecture

Ubuntu provides the operating system environment for container and cluster management.

### 4.1 Operating System Responsibilities

- Manage system resources.
- Run Docker Engine.
- Provide networking capabilities.
- Manage persistent host storage.
- Provide command-line administration.
- Support Kubernetes cluster operations.

### 4.2 Host-Level Software Components

| Component | Purpose |
|---|---|
| Ubuntu | Host operating system |
| Docker Engine | Container execution |
| Docker Compose | Multi-container application management |
| kubectl | Kubernetes cluster administration |
| KIND | Kubernetes cluster creation and management |
| Git | Source code and configuration version control |

---

## 5. Docker Infrastructure Architecture

Docker provides the container infrastructure used by KIND.

### 5.1 Docker Responsibilities

- Build application container images.
- Execute application containers.
- Run KIND Kubernetes nodes.
- Provide container networking.
- Manage container filesystems and image layers.

### 5.2 KIND Node Architecture

KIND runs Kubernetes nodes as Docker containers.

The cluster contains:

- One control-plane node.
- Three worker nodes.

```mermaid id="2qj8cp"
flowchart TB
    DOCKER["Docker Engine"]

    subgraph CLUSTER["KIND Cluster"]
        CP["Control Plane Container"]
        W1["Worker Container 1"]
        W2["Worker Container 2"]
        W3["Worker Container 3"]
    end

    DOCKER --> CP
    DOCKER --> W1
    DOCKER --> W2
    DOCKER --> W3
```

Each KIND node runs Kubernetes node components and a container runtime for application workloads.

### 5.3 Container Image Architecture

The application consists of independently packaged images:

| Image | Responsibility |
|---|---|
| `inventory-frontend` | React frontend and Nginx |
| `inventory-auth` | Authentication API |
| `inventory-service` | Inventory API |
| `postgres:15-alpine` | PostgreSQL database |

Docker images provide a consistent application runtime across deployment environments.

---

## 6. Infrastructure Resource Allocation

### 6.1 Compute Resources

The EC2 instance provides the CPU and memory resources shared by:

- Ubuntu host processes.
- Docker Engine.
- Kubernetes control plane.
- Kubernetes worker nodes.
- Application containers.
- PostgreSQL database workload.

The available resources must be shared across the entire cluster.

### 6.2 Resource Management

Kubernetes resource requests and limits define the CPU and memory allocation requirements for application containers.

| Resource | Purpose |
|---|---|
| CPU Request | Minimum CPU scheduling requirement |
| CPU Limit | Maximum CPU usage |
| Memory Request | Memory scheduling requirement |
| Memory Limit | Maximum memory usage |

Resource configuration helps prevent individual workloads from consuming all available host resources.

---

## 7. Storage Infrastructure

### 7.1 Storage Components

| Storage Component | Responsibility |
|---|---|
| EC2 EBS Volume | Host-level persistent block storage |
| Docker Storage | Container images and container filesystems |
| Kubernetes PV | Represents persistent storage |
| Kubernetes PVC | Requests persistent storage |
| PostgreSQL Volume | Stores database files |

### 7.2 Database Storage Architecture

PostgreSQL requires persistent storage so database files remain independent of the lifecycle of its Pod.

```mermaid id="l8x2cm"
flowchart TB
    EC2["AWS EC2"]
    EBS["EBS Block Storage"]
    HOST["Host Storage"]
    PV["PersistentVolume"]
    PVC["PersistentVolumeClaim"]
    POD["PostgreSQL Pod"]
    DB[("PostgreSQL Data Directory")]

    EC2 --> EBS
    EBS --> HOST
    HOST --> PV
    PV --> PVC
    PVC --> POD
    POD --> DB
```

The exact storage implementation depends on the configured Kubernetes storage provisioner and volume binding.

---

## 8. Network Infrastructure

### 8.1 Network Components

| Component | Responsibility |
|---|---|
| AWS VPC | Cloud network isolation |
| EC2 Security Group | Controls inbound and outbound traffic |
| EC2 Public IP | External connectivity |
| Docker Network | Connects KIND node containers |
| KIND Networking | Connects Kubernetes nodes |
| Kubernetes CNI | Pod networking |
| Kubernetes Services | Stable internal endpoints |

### 8.2 External Connectivity

External users access the application through the EC2 public endpoint or an associated domain name.

The application entry point forwards traffic into the Kubernetes networking environment.

### 8.3 Port Architecture

| Port | Protocol | Purpose |
|---:|---|---|
| 22 | TCP | SSH administration |
| 80 | TCP | HTTP |
| 443 | TCP | HTTPS |
| 5001 | TCP | Auth service application port |
| 5002 | TCP | Inventory service application port |
| 5432 | TCP | PostgreSQL database port |
| 6443 | TCP | Kubernetes API server |

Public exposure should be restricted to the ports required by the deployment architecture. Backend and database ports should remain internal rather than being opened to the internet.

---

## 9. Infrastructure Security

### 9.1 AWS Security

- Use Security Groups to control inbound and outbound traffic.
- Restrict SSH access to trusted source IP addresses.
- Avoid exposing database ports publicly.
- Allow only required application entry-point ports.
- Protect SSH private keys.

### 9.2 Host Security

- Keep the Ubuntu operating system updated.
- Use controlled administrative privileges.
- Protect Docker access.
- Avoid unnecessary host services.
- Secure environment configuration.

### 9.3 Container Security

- Use trusted base images.
- Keep application dependencies updated.
- Avoid storing secrets inside images.
- Use production-specific container configurations.
- Limit container resource consumption.

### 9.4 Infrastructure Secrets

Sensitive infrastructure configuration includes:

- SSH private keys.
- Database credentials.
- JWT signing secrets.
- Application API credentials.

These values should be stored securely and never committed to source control.

---

## 10. Infrastructure Availability and Reliability

The infrastructure design uses Kubernetes workload management and persistent database storage.

Important reliability mechanisms include:

- Kubernetes container restart policies.
- Deployment replica management.
- Readiness and liveness probes.
- Persistent database storage.
- Database backups.
- Resource requests and limits.
- Container health monitoring.

A single EC2 host running a KIND cluster is a learning and development topology. It does not provide the fault tolerance of a multi-instance production Kubernetes cluster.

---

## 11. Infrastructure Cost Considerations

The infrastructure uses an existing EC2 instance to minimize additional cloud resources.

Important cost components include:

| Resource | Cost Consideration |
|---|---|
| EC2 Instance | Compute usage while running |
| EBS Volume | Persistent storage charges |
| Public IPv4 | Applicable public IP charges |
| Data Transfer | Outbound network traffic |
| Domain | Domain registration and renewal |
| Load Balancer | Additional service charges if introduced |

The infrastructure design prioritizes reuse of existing resources and avoids unnecessary paid components.

---

## 12. Infrastructure Design Principles

1. Reuse existing cloud infrastructure.
2. Keep application workloads containerized.
3. Separate host infrastructure from application workloads.
4. Use Kubernetes for workload orchestration.
5. Use persistent storage for database files.
6. Restrict external network exposure.
7. Manage compute resources carefully.
8. Keep credentials outside source code.
9. Monitor resource consumption.
10. Maintain database backup and recovery capabilities.

---

**Document:** Infrastructure Design

**System:** Inventory Management System

**Infrastructure:** AWS EC2, Ubuntu, Docker and KIND

**Purpose:** Define the compute, storage, networking and security infrastructure supporting the application.

