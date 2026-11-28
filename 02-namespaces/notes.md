# Kubernetes Namespaces

## 1. Introduction

A Namespace is a Kubernetes resource used to logically organize and isolate resources inside a Kubernetes cluster.

Namespaces help separate resources belonging to different applications, environments, or teams.

## 2. Namespace YAML Configuration

File: `namespace.yaml`

| Field | Meaning |
|---|---|
| `apiVersion: v1` | Kubernetes core API version |
| `kind: Namespace` | Defines the resource type |
| `metadata` | Contains resource metadata |
| `metadata.name` | Defines the Namespace name |

## 3. Useful Commands

### Create a Namespace imperatively

```bash
kubectl create namespace nginx
```

### List Namespaces

```bash
kubectl get namespaces
```

### Get a specific Namespace

```bash
kubectl get namespace nginx
```

### Describe a Namespace

```bash
kubectl describe namespace nginx
```

### Create or update using YAML

```bash
kubectl apply -f 02-namespaces/namespace.yaml
```

### Delete a Namespace

```bash
kubectl delete namespace nginx
```

Warning: Deleting a Namespace also deletes the resources inside it.

## 4. Important Concepts

- Every Kubernetes resource belongs to a Namespace unless it is a cluster-scoped resource.
- `default` is the default Namespace.
- `kube-system` contains Kubernetes system components.
- Namespace names must be unique within a cluster.
- Namespaces provide logical separation, not a complete security boundary.
