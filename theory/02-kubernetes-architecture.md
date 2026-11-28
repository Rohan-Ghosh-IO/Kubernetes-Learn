# Kubernetes Architecture

## 1. Overview

Kubernetes architecture follows a Control Plane and Worker Node model.

A Kubernetes cluster consists of:

1. Control Plane – manages the cluster.
2. Worker Nodes – run application workloads.

```text
                 Kubernetes Cluster
                         |
             +-----------+-----------+
             |                       |
        Control Plane           Worker Nodes
             |                       |
       +-----+------+          +-----+------+
       |            |          |            |
   API Server   Scheduler    Kubelet     Kubelet
       |                       |            |
 Controller Manager       Container    Container
       |                   Runtime       Runtime
    etcd                       |            |
                           Application  Application
                              Pods         Pods
```

## 2. Control Plane Components

The Control Plane is responsible for managing the overall Kubernetes cluster.

### 2.1 kube-apiserver

The API Server is the entry point for communication with the Kubernetes cluster.

Responsibilities:
- Receives requests from kubectl and other clients.
- Validates and processes API requests.
- Communicates with etcd to read and store cluster state.
- Exposes the Kubernetes API.

Example:

```bash
kubectl get nodes
```

When we execute this command, kubectl communicates with the API Server to retrieve node information.

### 2.2 etcd

etcd is a distributed key-value store used by Kubernetes to store cluster data and state.

It stores information such as:
- Kubernetes resource configurations.
- Cluster state.
- Metadata about Pods, Nodes and other resources.

Important:
- etcd is the backing data store for Kubernetes.
- The API Server interacts with etcd.
- It is important to back up etcd in production clusters.

### 2.3 kube-scheduler

The Scheduler decides which Worker Node should run a newly created Pod.

It considers factors such as:
- Available CPU and memory.
- Resource requests and limits.
- Node selectors and affinity.
- Taints and tolerations.

Example:

When we create a Deployment with 2 replicas, Kubernetes creates Pods through its controllers. The Scheduler selects suitable nodes for the Pods that do not yet have a node assigned.

### 2.4 kube-controller-manager

The Controller Manager runs different controllers that continuously monitor the cluster.

A controller compares:
- Desired state – what we want.
- Actual state – what currently exists.

If the actual state differs from the desired state, the controller takes action to reconcile it.

Example:

If a Deployment requires 2 replicas but only 1 Pod exists, the relevant controllers work to create another Pod.

## 3. Worker Node Components

Worker Nodes are responsible for running application workloads.

### 3.1 kubelet

Kubelet is an agent that runs on each Worker Node.

Responsibilities:
- Communicates with the API Server.
- Receives Pod specifications assigned to its node.
- Ensures the required containers are running.
- Reports node and Pod status.

### 3.2 Container Runtime

The Container Runtime is responsible for running containers.

Examples:
- containerd
- CRI-O

Kubernetes communicates with container runtimes through the Container Runtime Interface (CRI).

Note: Docker Engine itself is not a Kubernetes CRI runtime in modern Kubernetes. Docker-built images can still run using compatible runtimes such as containerd.

### 3.3 kube-proxy

kube-proxy runs on nodes and implements Service networking behavior.

Responsibilities:
- Helps route network traffic to Service backends.
- Maintains network rules for Kubernetes Services.

Some cluster networking implementations replace kube-proxy with their own equivalent functionality.

## 4. How Kubernetes Components Work Together

Consider creating an Nginx Deployment:

```bash
kubectl create deployment nginx --image=nginx --replicas=2 -n nginx
```

High-level workflow:

1. kubectl sends the request to the API Server.
2. API Server validates the request and stores the desired state through etcd.
3. Deployment and ReplicaSet controllers observe the new resource.
4. The ReplicaSet controller ensures that 2 Pods are created.
5. The Scheduler assigns suitable Worker Nodes to the Pods.
6. Kubelet on each selected node observes the assigned Pods.
7. The Container Runtime downloads the image if necessary and starts the containers.
8. Kubelet reports the Pod status back to the API Server.

## 5. Kubernetes Architecture Commands

Check cluster nodes:

```bash
kubectl get nodes -o wide
```

Check system Pods:

```bash
kubectl get pods -n kube-system
```

Check all namespaces:

```bash
kubectl get namespaces
```

Describe a node:

```bash
kubectl describe node <node-name>
```

Check cluster information:

```bash
kubectl cluster-info
```

Check API resources:

```bash
kubectl api-resources
```

## 6. Important Revision Table

| Component | Responsibility |
|---|---|
| kube-apiserver | Entry point for Kubernetes API requests |
| etcd | Stores cluster state and configuration data |
| kube-scheduler | Assigns Pods to suitable nodes |
| kube-controller-manager | Runs controllers to maintain desired state |
| kubelet | Ensures assigned Pods are running on a node |
| Container Runtime | Runs containers |
| kube-proxy | Implements Service networking behavior |

## 7. Important Revision Points

- Control Plane manages the Kubernetes cluster.
- Worker Nodes run application workloads.
- API Server is the communication entry point.
- etcd stores Kubernetes cluster data.
- Scheduler selects nodes for unscheduled Pods.
- Controller Manager runs controllers that reconcile desired and actual state.
- Kubelet manages Pods assigned to its node.
- Container Runtime runs containers.
- kube-proxy helps implement Service networking.
- Kubernetes follows a declarative desired-state model.
