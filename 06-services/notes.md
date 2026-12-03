cat backend/prisma/schema.prisma# 06 - Kubernetes Services

## 1. What We Did

Created a Kubernetes **NodePort Service** to expose our existing Nginx Deployment and tested browser access using `kubectl port-forward`.

## 2. Service Configuration

File: `06-services/nginx-service.yaml`

Important configurations:

| Field | Purpose |
|---|---|
| `apiVersion: v1` | Kubernetes API version |
| `kind: Service` | Defines a Service resource |
| `metadata.name` | Service name: `nginx-service` |
| `metadata.namespace` | Namespace: `nginx` |
| `spec.selector` | Selects Pods with label `app: nginx` |
| `type: NodePort` | Exposes the Service through a node port |
| `port: 80` | Service port |
| `targetPort: 80` | Nginx container port |
| `nodePort: 30080` | NodePort assigned to the Service |

**Important:** The Service selector must match the labels on the Pods created by the Deployment.

## 3. Apply the Service

```bash
kubectl apply -f 06-services/nginx-service.yaml
```

## 4. Verify the Service

Check the Service:

```bash
kubectl get svc -n nginx
```

Check the Pod endpoints selected by the Service:

```bash
kubectl get endpoints nginx-service -n nginx
```

Our Service successfully selected two Nginx Pods:

- `10.244.1.2:80`
- `10.244.4.2:80`

This confirmed that the Service was connected to the Deployment's Pods.

## 5. Access Nginx Through Port Forwarding

We used:

```bash
kubectl port-forward svc/nginx-service 8080:80 --address 0.0.0.0 -n nginx
```

Meaning:

- `8080`: Port on the EC2 instance.
- `80`: Service port inside Kubernetes.
- `--address 0.0.0.0`: Allows connections through the EC2 network interfaces.

Keep this command running while accessing the application.

## 6. Browser Access

Opened:

```text
http://<EC2-PUBLIC-IP>:8080
```

Our EC2 public IP at the time of practice was `13.201.9.11`.

If required, allow inbound TCP port `8080` in the EC2 Security Group, preferably from your own IP.

**Result:** Successfully accessed the Nginx welcome page from the browser.

## 7. Important Difference

- **NodePort:** Exposes a Service on a port of the Kubernetes nodes (here, `30080`).
- **Port Forwarding:** Temporarily forwards a local/EC2 port to a Kubernetes Service (here, `8080` to `80`).

In this practical, browser access worked through port forwarding. We did not directly access NodePort `30080`.

## 8. Useful Commands

```bash
# Apply Service
kubectl apply -f 06-services/nginx-service.yaml

# List Services
kubectl get svc -n nginx

# Check Service endpoints
kubectl get endpoints nginx-service -n nginx

# Describe Service
kubectl describe svc nginx-service -n nginx

# Forward port to Service
kubectl port-forward svc/nginx-service 8080:80 --address 0.0.0.0 -n nginx
```
