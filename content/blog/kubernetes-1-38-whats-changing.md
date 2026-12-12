---
title: Kubernetes 1.38 arrives December 16: removals, breaking changes and what to check first
description: Kubernetes v1.38 is due December 16. It removes two kubectl variables, changes cgroup driver handling and makes pod-level resources and kuberc stable.
date: 2026-12-12
category: Tech News
readingTime: 5
keywords: Kubernetes 1.38, Kubernetes v1.38 release date, Kubernetes 1.38 breaking changes, cgroupDriver deprecated kubelet, kuberc stable, pod-level resources GA, EvictionRequest API, cgroup v1 removal Kubernetes
---

Kubernetes v1.38 is planned for Wednesday, December 16, 2026, and the release team has already published what to expect. Most of it is gradual cleanup, but one change can stop nodes from joining a cluster: the kubelet now expects the container runtime to report its cgroup driver. If you run your own nodes, build node images or maintain kubeadm scripts, read this before you upgrade. The list comes from the project's official sneak peek, which notes that details may change before release.

## The breaking change: container runtimes must report the cgroup driver

Until now, you told the kubelet which cgroup driver to use with the `cgroupDriver` field in its config, and it had to match the container runtime. In v1.38 the kubelet by default no longer accepts that legacy mechanism. It asks the runtime instead (KEP-4033).

What that means in practice:

- The `cgroupDriver` kubelet config field is deprecated, and the kubelet rejects it unless you turn on the temporary `LegacyCgroupDriverFallback` feature gate.
- The container runtime has to be running **before** the kubelet starts, because the kubelet queries it at startup.
- kubeadm no longer defaults `cgroupDriver` to `systemd`, and its preflight checks report an error if the runtime doesn't support the RPC the kubelet uses.

Check that your containerd or CRI-O version supports reporting the driver, and look at your systemd unit ordering if you start both from custom images. If you need time, the feature gate is the escape hatch. It is described as temporary, so plan to remove it.

## Removals

**kubectl WebSocket opt-out variables (KEP-4006).** `KUBECTL_REMOTE_COMMAND_WEBSOCKETS` and `KUBECTL_PORT_FORWARD_WEBSOCKETS` no longer have any effect. WebSockets have been the default since v1.30 for `exec`, `attach` and `cp`, and since v1.31 for `port-forward`. In v1.38, kubectl always tries WebSockets first and falls back to SPDY when it needs to. Nothing breaks, but if you set these variables to work around a proxy, that workaround is gone. Remove them from scripts and CI so they don't mislead the next person.

**kuberc `name` field (KEP-3104).** In the credential plugin allowlist of kubectl's user preferences file, `name` was an alias for `command` in the beta `kubectl.config.k8s.io/v1beta1` API. It has been deprecated since v1.36, and the new stable `kubectl.config.k8s.io/v1` API leaves it out. Rename `name` entries to `command`.

## Deprecations that keep moving

- **cgroup v1 (KEP-5573).** Since v1.35, the kubelet refuses to start on cgroup v1 nodes unless you set `failCgroupV1: false`. That option still works in v1.38, but removal is planned for a future release. If any of your nodes still run cgroup v1, this is the release cycle to schedule the migration.
- **Admission webhooks and review requests (KEP-5793).** With the `ExcludeAdmissionWebhookVirtualResources` gate, on by default since v1.37, admission webhooks no longer receive TokenReview, SubjectAccessReview and the other authentication and authorization review requests. Webhook configurations that name those resources now produce a deprecation warning. The gate is planned to be locked on when it graduates.

## What graduates

- **kubectl user preferences (kuberc)** goes stable. A `kuberc` file (by default `~/.kube/kuberc`) holds kubectl aliases, default flag values and credential plugin policy. Unlike kubeconfig, it contains no cluster details or credentials.
- **Pod-level resources** goes stable (KEP-2837). You can set CPU and memory requests and limits for the Pod as a whole, not only per container, and the pod-level values take precedence when both are set. One behavior change comes with it: on Linux nodes using cgroup v2 with `LimitedSwap`, a Pod whose pod-level memory request equals its memory limit gets no swap, for the Pod or any of its containers.
- **DRA partitionable devices** goes stable (KEP-4815), with the `DRAPartitionableDevices` gate locked on. This matters if you split GPUs or other accelerators between workloads through Dynamic Resource Allocation.
- **EvictionRequest API** arrives as alpha (KEP-4563). It gives an application time to prepare before it is evicted and falls back to the normal eviction API, which still respects PodDisruptionBudgets. It needs both the `EvictionRequestAPI` feature gate and the alpha API group enabled.

## Which versions are supported now

According to kubernetes.io, the supported minor versions are 1.37, 1.36 and 1.35, each with a patch release on December 8 (1.37.4, 1.36.8 and 1.35.12). Version 1.35 reaches end of life on February 28, 2027. If you are on 1.35, you have a little over two months to move to 1.36 or later. Managed services such as EKS, GKE and AKS follow their own schedules for offering new versions.

## What it means for developers

For application developers, v1.38 is mostly good news. Pod-level resources make it easier to size a Pod with sidecars without dividing limits between containers by hand, and kuberc going stable is a reason to move personal kubectl aliases out of shell profiles.

The risk sits with whoever owns the nodes. The cgroup driver change is the item most likely to cause a failed upgrade, and it fails early, when the kubelet starts. Test it on one node pool first. If you run kubeadm, run its preflight checks against your runtime before the upgrade instead of during it.

Small cleanup is worth doing now as well: search your repos and CI for the two kubectl WebSocket variables and for `name:` entries in kuberc files, and list any nodes still on cgroup v1. None of these will break on December 16, but each one is a future removal that is easier to handle on your own schedule.

## Sources

- [Kubernetes v1.38 Sneak Peek](https://kubernetes.io/blog/2026/11/23/kubernetes-v1-38-sneak-peek/) (Kubernetes Blog)
- [Kubernetes Releases](https://kubernetes.io/releases/) (Kubernetes)
- [Kubectl user preferences (kuberc)](https://kubernetes.io/docs/reference/kubectl/kuberc/) (Kubernetes Docs)
- [Assign Pod-level CPU and memory resources](https://kubernetes.io/docs/tasks/configure-pod-container/assign-pod-level-resources/) (Kubernetes Docs)
