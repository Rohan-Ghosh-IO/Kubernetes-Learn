
# Kubernetes Deployments

## 1. Introduction

A Kubernetes Deployment manages a set of identical Pods.

It ensures that the desired number of Pod replicas are running and replaces Pods when they fail or are deleted.

## 2. Why do we need Deployments?

Creating individual Pods manually is not ideal for production applications.

Deployments provide:
- Replica management
- Self-healing
- Rolling updates
- Rollbacks
- Declarative application management

## 3. Important YAML Fields

| Field | Meaning |
|---|---|
| `apiVersion: apps/v1` | Deployment API version |
| `kind: Deployment` | Kubernetes resource type |
| `metadata.name` | Deployment name |
| `namespace` | Namespace where Deployment lives |
| `replicas: 2` | Maintain two Pod replicas |
| `selector.matchLabels` | Identifies which Pods the Deployment manages |
| `template` | Blueprint used to create Pods |
| `template.metadata.labels` | Labels assigned to created Pods |
| `containers` | Container specifications |
| `containerPort: 80` | Port the container application listens on |

## 4. Important Concepts

### Labels and Selectors

Labels are key-value pairs attached to Kubernetes objects.

Example: `app: nginx`

Selectors identify resources based on their labels.

The Deployment selector must match the labels defined in the Pod template.

### Pod Template

The template defines how Kubernetes should create Pods managed by the Deployment.

### Replicas

`replicas: 2` means Kubernetes tries to maintain two identical Pods.

If one Pod gets deleted, Kubernetes creates a replacement.

## 5. Practical Commands

Apply configuration:

`kubectl apply -f nginx-deployment.yaml`

Check Deployment:

`kubectl get deployments -n nginx`

Check Pods:

`kubectl get pods -n nginx`

Detailed information:

`kubectl describe deployment nginx-deployment -n nginx`

## 6. Practical Experiment: Self-Healing

1. List the Pods.
2. Delete one Pod.
3. Watch the Pod status.
4. Observe Kubernetes creating a replacement.

Command:

`kubectl get pods -n nginx -w`

## 7. Key Learnings

- A Deployment manages Pods.
- A ReplicaSet maintains the desired number of Pods.
- The Pod template defines how new Pods are created.
- Labels and selectors connect Deployments to Pods.
- Kubernetes continuously maintains the desired state.

## 8. Troubleshooting

If a Deployment is not creating Pods:

- Check the namespace.
- Verify selector and template labels.
- Check the container image.
- Inspect events using `kubectl describe`.

