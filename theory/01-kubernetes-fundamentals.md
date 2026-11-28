# 01. Kubernetes Fundamentals

## 1. What is Kubernetes?

Kubernetes (K8s) is an open-source container orchestration platform used to automate the deployment, scaling, and management of containerized applications.

It helps manage applications running inside containers across multiple machines.

### Why do we need Kubernetes?

Imagine we have a web application running inside a Docker container.

Initially, one container may be enough. But as users increase:

- Application traffic increases.
- The container may crash.
- We may need multiple application instances.
- We need to distribute traffic.
- We need to manage application updates.

Managing all these things manually becomes difficult.

Kubernetes helps automate these operations.

## 2. What is Container Orchestration?

Container orchestration means automatically managing containers and their lifecycle.

Kubernetes provides:

| Feature | Meaning |
|---|---|
| Deployment | Deploy applications in the cluster |
| Scaling | Increase or decrease application replicas |
| Self-healing | Restart or replace failed Pods |
| Load balancing | Distribute traffic across application instances |
| Rolling updates | Update applications gradually |
| Rollback | Return to a previous application version |
| Service discovery | Allow applications to discover and communicate with each other |

## 3. Docker vs Kubernetes

| Docker | Kubernetes |
|---|---|
| Containerization platform | Container orchestration platform |
| Creates and runs containers | Manages containerized applications |
| Can run containers on a single machine | Manages workloads across cluster nodes |
| Provides Docker Engine | Uses a container runtime through Kubernetes interfaces |
| Does not provide Kubernetes-level orchestration by itself | Provides scaling, self-healing, scheduling, etc. |

**Important:** Docker and Kubernetes are not direct replacements for each other. Docker can build container images, while Kubernetes manages containerized workloads.

## 4. Important Kubernetes Terminology

### 4.1 Cluster

A Kubernetes cluster is a group of machines that run containerized applications.

A cluster contains:

- Control Plane
- Worker Nodes

### 4.2 Node

A Node is a machine in a Kubernetes cluster.

It can be:

- Physical machine
- Virtual machine

There are two main types:

| Node | Responsibility |
|---|---|
| Control Plane Node | Manages and controls the cluster |
| Worker Node | Runs application workloads |

### 4.3 Pod

A Pod is the smallest deployable unit in Kubernetes.

A Pod contains one or more containers that share networking and can share storage.

Example:

```text
Kubernetes Cluster
       |
       |---- Worker Node
                 |
                 |---- Pod
                        |
                        |---- Nginx Container
```

**Important points:**

- Kubernetes schedules Pods onto Nodes.
- A Pod gets its own IP address.
- Containers inside the same Pod share the Pod network.
- Pods are relatively temporary and can be replaced.

### 4.4 Container

A container is an isolated running instance of an application packaged with its dependencies.

Example:

```text
Pod
 |
 |---- Nginx Container
```

### 4.5 Deployment

A Deployment manages stateless application Pods.

It helps with:

- Maintaining the desired number of replicas.
- Rolling updates.
- Rollbacks.
- Managing ReplicaSets.

Example:

```text
Deployment
    |
    |---- ReplicaSet
              |
              |---- Pod 1
              |
              |---- Pod 2
```

If one managed Pod fails, Kubernetes works to maintain the desired replica count.

## 5. Kubernetes Self-Healing

Self-healing means Kubernetes works to maintain the desired state of an application.

Example:

Suppose a Deployment has two replicas.

```text
Desired replicas = 2

Pod 1 = Running
Pod 2 = Running
```

If Pod 2 fails:

```text
Pod 1 = Running
Pod 2 = Failed
```

The Deployment's controller works through its ReplicaSet to create a replacement Pod.

```text
Pod 1 = Running
Pod 2 = Failed
Pod 3 = Running (Replacement)
```

The desired number of replicas is restored.

**Note:** A replacement Pod is a new Pod. It does not necessarily have the same Pod name or IP address as the failed Pod.

## 6. Kubernetes Scaling

Scaling means changing the number of application instances or the resources available to them.

### 6.1 Horizontal Scaling

Horizontal scaling means increasing or decreasing the number of Pods.

Example:

```text
Before Scaling:

Deployment
    |
    |---- Pod 1
    |---- Pod 2

After Scaling:

Deployment
    |
    |---- Pod 1
    |---- Pod 2
    |---- Pod 3
    |---- Pod 4
```

Command:

```bash
kubectl scale deployment nginx-deployment --replicas=4 -n nginx
```

### 6.2 Vertical Scaling

Vertical scaling means increasing or decreasing the CPU and memory resources allocated to an application container.

Example:

```text
Before:
CPU    = 100m
Memory = 128Mi

After:
CPU    = 500m
Memory = 512Mi
```

**Important:** More replicas do not automatically mean more physical servers. Multiple Pods can run on the same Node, depending on scheduling and available resources.

## 7. Desired State and Actual State

Kubernetes follows a declarative approach.

We define the desired state in a YAML manifest, and Kubernetes controllers continuously work to make the actual state match it.

Example:

```yaml
apiVersion: apps/v1
kind: Deployment

metadata:
  name: nginx-deployment
  namespace: nginx

spec:
  replicas: 2

  selector:
    matchLabels:
      app: nginx

  template:
    metadata:
      labels:
        app: nginx

    spec:
      containers:
        - name: nginx
          image: nginx:latest
          ports:
            - containerPort: 80
```

Here, the desired state is two Nginx Pods.

Kubernetes continuously works to maintain that state.

## 8. Declarative vs Imperative Approach

| Declarative | Imperative |
|---|---|
| Define the desired state | Give direct commands |
| Usually uses YAML manifests | Usually uses kubectl commands |
| Kubernetes works toward the defined state | We explicitly tell Kubernetes what action to perform |
| Easier to maintain configuration in files | Useful for quick operations and learning |

### Declarative example

```bash
kubectl apply -f nginx-deployment.yaml
```

### Imperative example

```bash
kubectl run nginx --image=nginx -n nginx
```

## 9. Important Kubernetes Commands

### Cluster Information

```bash
kubectl cluster-info
```

Displays information about the Kubernetes control plane and cluster services.

```bash
kubectl get nodes
```

Lists the Nodes in the cluster.

### Pod Commands

```bash
kubectl get pods
```

Lists Pods in the default namespace.

```bash
kubectl get pods -n nginx
```

Lists Pods in the nginx namespace.

```bash
kubectl describe pod nginx -n nginx
```

Displays detailed information about a Pod.

### Deployment Commands

```bash
kubectl get deployments -n nginx
```

Lists Deployments.

```bash
kubectl describe deployment nginx-deployment -n nginx
```

Displays Deployment details.

```bash
kubectl get all -n nginx
```

Displays common Kubernetes resources in the nginx namespace.

### YAML Commands

```bash
kubectl apply -f nginx-deployment.yaml
```

Creates or updates resources using a YAML manifest.

```bash
kubectl delete -f nginx-deployment.yaml
```

Deletes resources defined in the YAML manifest.

## 10. Important Revision Points

1. Kubernetes is a container orchestration platform.
2. K8s is the abbreviation for Kubernetes.
3. A cluster consists of a Control Plane and Worker Nodes.
4. A Node is a machine in the Kubernetes cluster.
5. A Pod is the smallest deployable unit in Kubernetes.
6. A Pod can contain one or more containers.
7. A Deployment manages stateless application Pods.
8. A ReplicaSet maintains the desired number of Pod replicas.
9. Self-healing helps restore the desired state.
10. Horizontal scaling changes the number of Pods.
11. Vertical scaling changes the resources allocated to containers.
12. Kubernetes uses declarative configuration through YAML manifests.
13. `kubectl` is the command-line tool used to interact with Kubernetes.

## 11. Quick Interview Questions

**Q1. What is Kubernetes?**

Kubernetes is an open-source container orchestration platform used to deploy, scale, and manage containerized applications.

**Q2. What is a Pod?**

A Pod is the smallest deployable unit in Kubernetes. It contains one or more containers sharing network and storage resources.

**Q3. What is a Node?**

A Node is a physical or virtual machine that runs Kubernetes workloads.

**Q4. What is a Cluster?**

A Cluster is a group of Nodes managed by Kubernetes.

**Q5. What is self-healing?**

Self-healing is
