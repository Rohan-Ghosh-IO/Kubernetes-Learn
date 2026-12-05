
# Kubernetes Annotations

## What are Annotations?

Annotations are key-value metadata attached to Kubernetes objects. They store additional information such as descriptions, version details, and maintainer information.

**Why use them?**

To store useful information about Kubernetes resources for developers, monitoring tools, and automation systems.

## Commands Used

```bash
# Apply the YAML configuration
kubectl apply -f 07-annotations/annotations.yaml

# View Pod annotations
kubectl get pod annotation-demo -o jsonpath='{.metadata.annotations}'

# Describe the Pod
kubectl describe pod annotation-demo

# View Pod labels
kubectl get pod annotation-demo --show-labels

# Delete the Pod
kubectl delete -f 07-annotations/annotations.yaml
```

## Key Takeaway

Labels identify and select resources, whereas annotations store additional information about resources.
