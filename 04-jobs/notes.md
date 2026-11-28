# 04. Kubernetes Jobs

## 1. What is a Job?

A Kubernetes Job is a workload resource that creates Pods to perform finite tasks and ensures that the required number of tasks complete successfully.

Unlike a Deployment, which manages long-running applications, a Job is designed for tasks that should eventually finish.

### Real-world use cases

- Database backups
- Sending bulk emails
- Generating reports
- Data processing
- File conversion
- Database migration

## 2. Job Architecture

```text
Job
 |
 |---- Pod
        |
        |---- Container
               |
               |---- Execute task
               |
               |---- Complete successfully
```

The Job controller monitors the Pods and tracks successful task completions.

## 3. Important Job Fields

| Field | Meaning |
|---|---|
| `apiVersion` | API version; Jobs use `batch/v1` |
| `kind` | Kubernetes resource type; `Job` |
| `metadata.name` | Name of the Job |
| `metadata.namespace` | Namespace where the Job is created |
| `spec.completions` | Number of successful completions required |
| `spec.parallelism` | Maximum number of Pods running simultaneously |
| `spec.template` | Pod template used to create Job Pods |
| `containers` | Container configuration |
| `image` | Container image |
| `command` | Command executed inside the container |
| `restartPolicy` | Container restart policy for the Pod |

## 4. Job YAML Manifest

File: `demo-job.yaml`

```yaml
apiVersion: batch/v1
kind: Job

metadata:
  name: demo-job
  namespace: nginx

spec:
  # Number of successful task completions required
  completions: 1

  # Maximum number of Pods running simultaneously
  parallelism: 1

  # Template used to create the Job Pod
  template:
    metadata:
      name: demo-job-pod
      labels:
        app: batch-task

    spec:
      containers:
        - name: batch-container
          image: busybox:latest

          # Print a message and wait for 10 seconds
          command: ["sh", "-c", "echo Hello Dosto! && sleep 10"]

      # Do not restart the container in the same Pod
      restartPolicy: Never
```

## 5. Completions vs Parallelism

### Completions

Defines how many successful task executions are required.

Example:

```yaml
completions: 5
```

The Job must achieve five successful completions.

### Parallelism

Defines the maximum number of Pods that can execute simultaneously.

Example:

```yaml
parallelism: 2
```

At most two Job Pods can run simultaneously.

### Combined example

```yaml
completions: 5
parallelism: 2
```

Kubernetes works toward five successful completions while allowing at most two Pods to run simultaneously.

## 6. Practical Implementation

### Create the Job

```bash
kubectl apply -f 04-jobs/demo-job.yaml
```

Expected output:

```text
job.batch/demo-job created
```

### Check Jobs

```bash
kubectl get jobs -n nginx
```

### Check Job Pods

```bash
kubectl get pods -n nginx -l app=batch-task
```

### Check logs

```bash
kubectl logs job/demo-job -n nginx
```

Expected output:

```text
Hello Dosto!
```

### Describe Job

```bash
kubectl describe job demo-job -n nginx
```

Provides detailed information, including:

- Job configuration
- Completions
- Parallelism
- Pod status
- Events
- Container configuration

## 7. Understanding Our Practical Output

### Job status

```text
NAME       STATUS      COMPLETIONS
demo-job   Complete    1/1
```

The Job successfully completed one required task.

### Pod status

```text
NAME             READY   STATUS      RESTARTS
demo-job-9p6lr   0/1     Completed   0
```

Explanation:

- `0/1`: No containers are currently ready out of one.
- `Completed`: The container successfully finished its task.
- `0`: No container restarts occurred.

### Job Pod status summary

```text
Pods Statuses: 0 Active / 1 Succeeded / 0 Failed
```

This confirms that one Pod succeeded and none failed.

### Job events

```text
SuccessfulCreate  Created pod: demo-job-9p6lr
Completed         Job completed
```

The Job controller created the Pod and detected successful completion.

## 8. Restart Policy

For Job Pods, the restart policy must be either:

- `Never`
- `OnFailure`

Our example uses:

```yaml
restartPolicy: Never
```

With `Never`, a failed container is not restarted inside the same Pod. The Job controller may create another Pod to retry the task, subject to its retry limits.

## 9. Job vs Deployment

| Deployment | Job |
|---|---|
| Manages long-running applications | Manages finite tasks |
| Maintains desired running replicas | Tracks successful task completions |
| Commonly used for web applications | Commonly used for batch processing |
| Example: Nginx server | Example: Database backup |

## 10. Important Revision Points

1. Job is a Kubernetes workload resource.
2. Jobs are used for finite tasks.
3. Jobs use the `batch/v1` API.
4. `completions` defines the required successful executions.
5. `parallelism` defines the maximum simultaneous Pods.
6. `template` defines the Pod specification.
7. Job Pods can reach the `Completed` state.
8. `restartPolicy` must be `Never` or `OnFailure`.
9. A completed Job normally retains its Pod and logs.
10. The Job controller tracks successful and failed executions.

## 11. Quick Interview Questions

**Q1. What is a Kubernetes Job?**

A Job is a workload resource that runs Pods to complete finite tasks and tracks successful completions.

**Q2. What is the difference between a Job and Deployment?**

A Deployment manages long-running applications, whereas a Job manages tasks that should finish.

**Q3. What is completions?**

It specifies the number of successful task executions required.

**Q4. What is parallelism?**

It specifies the maximum number of Job Pods allowed to run simultaneously.

**Q5. What is the purpose of restartPolicy?**

It defines what happens when a container exits. Job Pods support `Never` and `OnFailure`.

**Q6. Why does a completed Job Pod show READY 0/1?**

Because the container has finished execution and is no longer running or ready to serve traffic.
