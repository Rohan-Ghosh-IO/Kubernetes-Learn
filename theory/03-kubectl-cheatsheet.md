# kubectl Cheatsheet

## 1. What is kubectl?

`kubectl` is the command-line tool used to communicate with a Kubernetes cluster.

It sends requests to the Kubernetes API Server to create, inspect, update and delete Kubernetes resources.

## 2. Cluster Information

| Command | Purpose |
|---|---|
| `kubectl version` | Shows client and server versions |
| `kubectl cluster-info` | Displays cluster information |
| `kubectl get nodes` | Lists cluster nodes |
| `kubectl get nodes -o wide` | Shows additional node details |
| `kubectl describe node <node-name>` | Displays detailed node information |
| `kubectl get namespaces` | Lists namespaces |
| `kubectl get componentstatuses` | Legacy component health command; deprecated |

## 3. Get Resources

General syntax:

```bash
kubectl get <resource> -n <namespace>
```

Examples:

```bash
kubectl get pods
kubectl get pods -n nginx
kubectl get pods -A

kubectl get deployments -n nginx
kubectl get replicasets -n nginx
kubectl get services -n nginx

kubectl get all -n nginx
```

Useful output formats:

```bash
kubectl get pods -o wide
kubectl get pods -o yaml
kubectl get pods -o json
```

## 4. Create Resources

Create a Pod imperatively:

```bash
kubectl run nginx --image=nginx -n nginx
```

Create a Deployment:

```bash
kubectl create deployment nginx-deployment --image=nginx --replicas=2 -n nginx
```

Create a Namespace:

```bash
kubectl create namespace development
```

Create a resource declaratively from YAML:

```bash
kubectl apply -f deployment.yaml
```

Apply all YAML files in a directory:

```bash
kubectl apply -f ./manifests/
```

## 5. Describe Resources

`describe` displays detailed information about a Kubernetes resource.

```bash
kubectl describe pod nginx -n nginx
kubectl describe deployment nginx-deployment -n nginx
kubectl describe node <node-name>
```

It is useful for checking:
- Resource configuration.
- Current status.
- Events.
- Scheduling issues.
- Container problems.

## 6. Delete Resources

```bash
kubectl delete pod nginx -n nginx
kubectl delete deployment nginx-deployment -n nginx
kubectl delete service nginx-service -n nginx
kubectl delete namespace development
```

Delete resources using a YAML file:

```bash
kubectl delete -f deployment.yaml
```

## 7. Scaling Deployments

Scale a Deployment to 5 replicas:

```bash
kubectl scale deployment nginx-deployment -n nginx --replicas=5
```

Scale it back to 2:

```bash
kubectl scale deployment nginx-deployment -n nginx --replicas=2
```

Verify:

```bash
kubectl get deployments -n nginx
kubectl get pods -n nginx
```

## 8. Update Deployments

Update the container image:

```bash
kubectl set image deployment/nginx-deployment nginx=nginx:1.27 -n nginx
```

Check rollout status:

```bash
kubectl rollout status deployment/nginx-deployment -n nginx
```

View rollout history:

```bash
kubectl rollout history deployment/nginx-deployment -n nginx
```

Undo the last rollout:

```bash
kubectl rollout undo deployment/nginx-deployment -n nginx
```

## 9. Pod Logs and Container Access

View logs:

```bash
kubectl logs nginx -n nginx
```

Follow logs continuously:

```bash
kubectl logs -f nginx -n nginx
```

Open a shell inside a running container:

```bash
kubectl exec -it nginx -n nginx -- bash
```

For containers without Bash:

```bash
kubectl exec -it nginx -n nginx -- sh
```

For a Pod with multiple containers:

```bash
kubectl exec -it <pod-name> -c <container-name> -n nginx -- sh
```

## 10. Port Forwarding

Forward local port 8080 to port 80 of a Pod:

```bash
kubectl port-forward pod/nginx 8080:80 -n nginx
```

Then open:

```text
http://localhost:8080
```

Port forwarding is useful for local testing. It does not expose the application publicly.

## 11. Namespaces

List namespaces:

```bash
kubectl get namespaces
```

Create a namespace:

```bash
kubectl create namespace development
```

Run a Pod in a namespace:

```bash
kubectl run nginx --image=nginx -n development
```

Set the current kubectl namespace:

```bash
kubectl config set-context --current --namespace=development
```

## 12. YAML Validation and Dry Run

Validate a manifest on the server without persisting it:

```bash
kubectl apply --dry-run=server -f deployment.yaml
```

Preview the changes:

```bash
kubectl diff -f deployment.yaml
```

Apply the manifest:

```bash
kubectl apply -f deployment.yaml
```

## 13. Troubleshooting Commands

```bash
kubectl get pods -A
kubectl describe pod <pod-name> -n <namespace>
kubectl logs <pod-name> -n <namespace>
kubectl get events -n <namespace> --sort-by=.metadata.creationTimestamp
kubectl describe node <node-name>
kubectl top nodes
kubectl top pods -A
```

Note: `kubectl top` requires Metrics Server to be installed and working.

## 14. Important Command Differences

| Command | Difference |
|---|---|
| `get` | Lists resources and their status |
| `describe` | Shows detailed resource information and events |
| `create` | Creates resources imperatively |
| `apply` | Creates or updates resources declaratively |
| `delete` | Deletes resources |
| `edit` | Opens a live resource for editing |
| `logs` | Displays container logs |
| `exec` | Executes a command inside a container |
| `scale` | Changes the replica count |
| `rollout` | Manages Deployment rollouts |

## 15. Important Revision Points

- kubectl communicates with the Kubernetes API Server.
- `-n` specifies a namespace.
- `-A` lists resources across all namespaces.
- `-o wide` displays additional details.
- `-o yaml` displays resource configuration.
- `apply -f` manages resources using YAML manifests.
- `describe` is useful for troubleshooting.
- `logs` helps inspect application output.
- `exec` allows commands to run inside containers.
- `rollout undo` can revert a Deployment rollout.
