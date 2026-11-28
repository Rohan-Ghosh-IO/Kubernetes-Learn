# KIND Cluster Setup on AWS EC2

## 1. Introduction

KIND stands for Kubernetes IN Docker. It allows us to run a Kubernetes cluster using Docker containers as Kubernetes nodes.

In this project, KIND is used to create a multi-node Kubernetes cluster on an AWS EC2 Ubuntu instance.

## 2. Cluster Configuration

The `config.yml` file defines the KIND cluster configuration.

| Field | Meaning |
|---|---|
| `kind: Cluster` | Defines a KIND cluster configuration |
| `apiVersion` | Specifies the KIND configuration API version |
| `nodes` | Defines the Kubernetes nodes |
| `role: control-plane` | Creates the Kubernetes control-plane node |
| `role: worker` | Creates a worker node |
| `image` | Specifies the Kubernetes node image |
| `extraPortMappings` | Maps container ports to host ports |

## 3. Cluster Architecture

This project uses:

- 1 Control Plane node
- 3 Worker nodes
- Kubernetes node image: `kindest/node:v1.31.2`

## 4. Port Mapping

| Container Port | Host Port | Protocol |
|---|---|---|
| 80 | 80 | TCP |
| 443 | 443 | TCP |

Port mappings allow traffic received on the EC2 host ports to be forwarded to the configured KIND node ports.

## 5. Useful Commands

### Create the cluster

```bash
kind create cluster --name tws-cluster --config cluster-setup/config.yml
```

### List KIND clusters

```bash
kind get clusters
```

### View Kubernetes nodes

```bash
kubectl get nodes -o wide
```

### View cluster information

```bash
kubectl cluster-info
```

### View Docker containers

```bash
docker ps
```

## 6. Important Notes

- KIND uses Docker containers as Kubernetes nodes.
- The control plane manages the Kubernetes cluster.
- Worker nodes run application workloads.
- `kubectl` communicates with the Kubernetes API server.
- The kubeconfig file is generally stored at `~/.kube/config`.
- Do not commit private kubeconfig files or credentials to GitHub.
