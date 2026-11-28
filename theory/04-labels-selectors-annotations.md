# Kubernetes Labels, Selectors and Annotations

## 1. Introduction

Labels, Selectors and Annotations are used to organize, identify and manage Kubernetes resources.

They are metadata attached to Kubernetes objects such as Pods, Deployments, Services and Nodes.

## 2. What are Labels?

Labels are key-value pairs attached to Kubernetes objects.

They help organize and identify resources.

Example:

```yaml
metadata:
  labels:
    app: nginx
    environment: production
    tier: frontend
```

Here:

| Key | Value |
|---|---|
| app | nginx |
| environment | production |
| tier | frontend |

A resource can have multiple labels.

### Why do we need Labels?

Imagine an application with:
- 5 frontend Pods.
- 3 backend Pods.
- 2 database Pods.

Labels help us identify and group these Pods.

Example:

```bash
kubectl get pods --show-labels -n nginx
```

## 3. What are Selectors?

Selectors are used to find Kubernetes resources based on their labels.

In simple words:

- Labels identify resources.
- Selectors select resources using those labels.

### Example: Equality-based Selector

```bash
kubectl get pods -l app=nginx -n nginx
```

This command returns Pods having the label `app=nginx`.

Other examples:

```bash
kubectl get pods -l environment=production -n nginx
kubectl get pods -l app=nginx,tier=frontend -n nginx
```

Multiple comma-separated requirements are combined using AND logic.

### Example: Set-based Selector

```bash
kubectl get pods -l 'environment in (production,staging)' -n nginx
```

This selects Pods whose environment label is either production or staging.

Other supported operators include:
- `in`
- `notin`
- `exists` (label key exists)
- `!key` (label key does not exist)

## 4. Labels and Selectors in Deployments

Deployments use selectors to identify the Pods they manage.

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
```

Important relationship:

```text
Deployment
    |
    v
Selector: app=nginx
    |
    v
Pod Template Label: app=nginx
    |
    v
Pods
```

**Important:** `spec.selector.matchLabels` must match the labels in `spec.template.metadata.labels`.

For an `apps/v1` Deployment, its selector is required and immutable after creation.

## 5. What are Annotations?

Annotations are key-value metadata used to store additional information about Kubernetes objects.

Unlike labels, annotations are not intended for selecting resources.

They can store:
- Application documentation.
- Build information.
- Deployment details.
- Contact information.
- Tool-specific metadata.

Example:

```yaml
metadata:
  name: nginx
  annotations:
    description: "Nginx frontend application"
    owner: "development-team"
    version: "1.0"
```

View annotations:

```bash
kubectl describe pod <pod-name> -n nginx
```

View labels and annotations in YAML:

```bash
kubectl get pod <pod-name> -n nginx -o yaml
```

## 6. Labels vs Selectors vs Annotations

| Feature | Labels | Selectors | Annotations |
|---|---|---|---|
| Purpose | Identify and categorize resources | Find resources using labels | Store additional metadata |
| Key-value pairs | Yes | Uses label expressions | Yes |
| Used for filtering | Yes, through selectors | Yes | No |
| Used by Deployments | Yes | Yes | Optional |
| Stores descriptive information | Possible | No | Yes |

## 7. Practical Commands

Display labels:

```bash
kubectl get pods -n nginx --show-labels
```

Filter Pods:

```bash
kubectl get pods -n nginx -l app=nginx
```

Add a label:

```bash
kubectl label pod <pod-name> environment=production -n nginx
```

Update an existing label:

```bash
kubectl label pod <pod-name> environment=staging --overwrite -n nginx
```

Remove a label:

```bash
kubectl label pod <pod-name> environment- -n nginx
```

Add an annotation:

```bash
kubectl annotate pod <pod-name> owner=development-team -n nginx
```

Remove an annotation:

```bash
kubectl annotate pod <pod-name> owner- -n nginx
```

## 8. Important Revision Points

- Labels are key-value pairs used to identify and organize resources.
- Selectors find resources using their labels.
- Deployments use selectors to identify the Pods they manage.
- Deployment selectors must match Pod template labels.
- Annotations store additional descriptive metadata.
- Annotations are not used for selecting resources.
- Labels and annotations can both be attached to the same Kubernetes object.
- Kubernetes supports equality-based and set-based label selectors.
