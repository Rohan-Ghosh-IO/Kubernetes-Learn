
# Kubernetes Taints & Tolerations

## What are Taints & Tolerations?

Taints restrict Pods from being scheduled on specific Nodes. Tolerations allow Pods to tolerate matching Node taints.

**Why use them?**

To control which workloads are allowed to run on specific Kubernetes Nodes.

## Commands Used

```bash
# List nodes
kubectl get nodes

# Apply taint
kubectl taint nodes tws-cluster-worker2 workload=database:NoSchedule

# Check node taints
kubectl describe node tws-cluster-worker2

# Deploy test Pod
kubectl apply -f 08-taints-tolerations/taints-tolerations.yaml

# Check Pod placement
kubectl get pods -o wide

# Delete test Pod
kubectl delete -f 08-taints-tolerations/taints-tolerations.yaml

# Remove taint
kubectl taint nodes tws-cluster-worker2 workload=database:NoSchedule-
```

## Key Takeaway

Taint restricts a Node, toleration allows a Pod, and nodeSelector targets a specific Node.
