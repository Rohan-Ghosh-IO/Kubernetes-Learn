# Kubernetes Workloads Comparison

## 1. Introduction

Kubernetes provides different workload resources to manage application containers.

Each workload type is designed for a particular requirement.

The important workload resources are:

1. Pod
2. ReplicaSet
3. Deployment
4. StatefulSet
5. DaemonSet
6. Job
7. CronJob

Jobs and CronJobs are intentionally left for their dedicated learning section.

## 2. Pod

A Pod is the smallest deployable unit in Kubernetes.

It can contain one or more containers that share network resources and storage volumes.

### Characteristics

- Runs one or more containers.
- Has its own IP address.
- Is an ephemeral resource.
- Can be created directly or managed by workload controllers.

Example:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: nginx
spec:
  containers:
    - name: nginx
      image: nginx
      ports:
        - containerPort: 80
```

Use case: Running a simple application container for testing or learning.

## 3. ReplicaSet

A ReplicaSet ensures that a specified number of identical Pod replicas are running at a given time.

### Characteristics

- Maintains the desired number of Pods.
- Creates replacement Pods when existing Pods are deleted or fail.
- Uses labels and selectors to identify Pods.
- Usually managed indirectly through Deployments.

Example:

```yaml
apiVersion: apps/v1
kind: ReplicaSet
metadata:
  name: nginx-replicaset
spec:
  replicas: 3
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
          image: nginx
```

Use case: Maintaining a fixed number of identical application Pods.

## 4. Deployment

A Deployment manages stateless application workloads.

It manages ReplicaSets, which in turn manage Pods.

### Characteristics

- Maintains the desired number of replicas.
- Supports rolling updates.
- Supports rollbacks.
- Replaces failed or deleted Pods through its ReplicaSet.
- Provides declarative application management.

Relationship:

```text
Deployment
    |
    v
ReplicaSet
    |
    v
Pods
```

Example:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nginx-deployment
spec:
  replicas: 3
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

Use case:
- Backend APIs.
- Frontend applications.
- Stateless web applications.
- Microservices.

## 5. StatefulSet

A StatefulSet manages stateful applications that require stable identities and persistent storage.

Unlike ordinary Deployment Pods, StatefulSet Pods have predictable identities.

### Characteristics

- Provides stable Pod identities.
- Provides stable network identities when used with a Headless Service.
- Supports persistent storage through volume claim templates.
- Supports ordered deployment and scaling.
- Supports ordered termination.

Example:

```yaml
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: nginx-stateful
spec:
  serviceName: nginx-headless
  replicas: 2
  selector:
    matchLabels:
      app: nginx-stateful
  template:
    metadata:
      labels:
        app: nginx-stateful
    spec:
      containers:
        - name: nginx
          image: nginx
```

Note: A complete StatefulSet setup generally also requires a suitable Service and, when persistent data is needed, storage configuration.

Use cases:
- Databases.
- Distributed databases.
- Stateful distributed systems.
- Applications requiring stable identities.

## 6. DaemonSet

A DaemonSet ensures that a copy of a Pod runs on each eligible Node.

When a new eligible Node joins the cluster, the DaemonSet can automatically schedule its Pod there.

### Characteristics

- Runs a Pod on each eligible Node.
- Automatically handles newly eligible Nodes.
- Useful for node-level services.
- Can use node selectors, affinity and tolerations to control placement.

Example:

```yaml
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: nginx-daemon
spec:
  selector:
    matchLabels:
      app: nginx-daemon
  template:
    metadata:
      labels:
        app: nginx-daemon
    spec:
      containers:
        - name: nginx
          image: nginx
```

Use cases:
- Log collection agents.
- Monitoring agents.
- Node-level networking components.
- Security agents.

Important: A DaemonSet runs on eligible Nodes, not necessarily every Node in the cluster. Control Plane nodes may be excluded by scheduling rules.

## 7. Jobs and CronJobs

These are workload resources for finite tasks and scheduled tasks.

They are intentionally reserved for the dedicated Jobs and CronJobs section later in this learning roadmap.

## 8. Comparison Table

| Feature | Pod | ReplicaSet | Deployment | StatefulSet | DaemonSet |
|---|---|---|---|---|---|
| Main purpose | Run containers | Maintain Pod count | Manage stateless applications | Manage stateful applications | Run Pods on eligible Nodes |
| Replica management | No controller | Yes | Yes, through ReplicaSet | Yes | Node-based |
| Stable identity | Not guaranteed after recreation | Not guaranteed | Not guaranteed | Yes | Pod identity tied to Node placement |
| Rolling updates | No built-in rollout controller | Limited | Yes | Yes | Yes |
| Persistent storage | Can mount volumes | Via Pod template | Via Pod template | Supports volume claim templates | Can mount volumes |
| Common use | Testing | Pod replication | Web applications and APIs | Databases | Monitoring and logging agents |

## 9. Important Differences

### ReplicaSet vs Deployment

- ReplicaSet maintains the desired number of Pods.
- Deployment manages ReplicaSets.
- Deployment provides rolling updates and rollbacks.
- In normal application development, prefer Deployment over creating ReplicaSets directly.

### Deployment vs StatefulSet

- Deployment is commonly used for stateless applications.
- StatefulSet is designed for applications needing stable identities and storage.
- Deployment Pods do not receive stable ordinal identities.
- StatefulSet Pods have predictable identities such as `database-0` and `database-1`.

### Deployment vs DaemonSet

- Deployment controls a desired number of replicas.
- DaemonSet ensures a Pod runs on every eligible Node.
- Deployment is useful for application services.
- DaemonSet is useful for node-level agents.

## 10. Useful Commands

List Deployments:

```bash
kubectl get deployments -A
```

List ReplicaSets:

```bash
kubectl get replicasets -A
```

List StatefulSets:

```bash
kubectl get statefulsets -A
```

List DaemonSets:

```bash
kubectl get daemonsets -A
```

List Pods:

```bash
kubectl get pods -A
```

Describe a Deployment:

```bash
kubectl describe deployment nginx-deployment -n nginx
```

## 11. Interview Revision Questions

1. What is the difference between a Pod and a ReplicaSet?
2. Why do we use Deployments instead of ReplicaSets directly?
3. What is the difference between Deployment and StatefulSet?
4. Why does StatefulSet provide stable Pod identities?
5. What is the purpose of a DaemonSet?
6. Does a DaemonSet always run on every Node?
7. Which workload is generally preferred for stateless backend APIs?
8. Which workload is suitable for node-level monitoring agents?

## 12. Important Revision Points

- Pod is the smallest deployable unit.
- ReplicaSet maintains the desired Pod count.
- Deployment manages ReplicaSets and supports rollout operations.
- StatefulSet manages applications needing stable identities and storage.
- DaemonSet runs Pods on eligible Nodes.
- Jobs and CronJobs are used for finite and scheduled tasks and will be studied separately.
