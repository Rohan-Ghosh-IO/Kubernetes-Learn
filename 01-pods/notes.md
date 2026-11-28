\# Kubernetes Pods

## 1. Introduction

A Pod is the smallest deployable unit in Kubernetes.

A Pod can contain one or more containers that share network resources and storage volumes.

In this practical exercise, we created an Nginx Pod inside the `nginx` Namespace.

## 2. Pod YAML Configuration

File: `nginx-pod.yaml`

| Field | Meaning |
|---|---|
| `apiVersion: v1` | Kubernetes core API version |
| `kind: Pod` | Defines the resource type |
| `metadata.name` | Pod name |
| `metadata.namespace` | Namespace where the Pod runs |
| `metadata.labels` | Key-value labels assigned to the Pod |
| `spec` | Defines the desired Pod configuration |
| `containers` | List of containers inside the Pod |
| `containers.name` | Container name |
| `containers.image` | Container image |
| `imagePullPolicy` | Controls when Kubernetes pulls the image |
| `containerPort` | Documents the port the container listens on |

## 3. Useful Commands

### Create a Pod imperatively

```bash
kubectl run nginx --image=nginx -n nginx
```

### Create or update using YAML

```bash
kubectl apply -f 01-pods/nginx-pod.yaml
```

### List Pods

```bash
kubectl get pods -n nginx
```

### Get additional Pod information

```bash
kubectl get pods -n nginx -o wide
```

### Describe a Pod

```bash
kubectl describe pod nginx -n nginx
```

### Execute a command inside a container

```bash
kubectl exec -it nginx -n nginx -- bash
```

### View Pod logs

```bash
kubectl logs nginx -n nginx
```

### Delete a Pod

```bash
kubectl delete pod nginx -n nginx
```

## 4. Important Concepts

- A Pod is the smallest deployable Kubernetes unit.
- A Pod can contain multiple containers.
- Containers inside a Pod share the same network namespace.
- Each Pod receives its own IP address.
- Pods are ephemeral and can be recreated.
- Labels help identify and organize Kubernetes resources.
- `containerPort` does not expose the application outside the cluster.

## 5. Pod Lifecycle

Common Pod phases:

| Phase | Meaning |
|---|---|
| Pending | Pod is waiting to be scheduled or initialized |
| Running | At least one container is running |
| Succeeded | All containers completed successfully |
| Failed | All containers terminated unsuccessfully |
| Unknown | Pod status cannot be determined |

## 6. Practical Learning

We created an Nginx Pod using `kubectl run`, inspected its YAML configuration, and learned how to manage it using `kubectl` commands.

We also converted the imperative configuration into a declarative YAML manifest.
