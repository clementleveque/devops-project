1) What is the role of a namespace? Does it provide strong security isolation by itself?

A Kubernetes namespace organizes resources into separate logical environments within the same cluster. It helps manage resources and access permissions. However, namespaces alone do not provide strong security isolation. Additional mechanisms such as RBAC, NetworkPolicies and resource quotas are required.

2) Why does Kubernetes recreate the deleted pod? Which component is responsible?

Kubernetes recreates the deleted Pod because the Deployment specifies a desired state of three replicas. The ReplicaSet controller detects that the actual number of Pods is below the desired number and automatically creates a replacement Pod.

3) What is the difference between a readiness and a liveness probe? What happens to traffic when readiness fails?

A readiness probe checks whether a container is ready to receive traffic, while a liveness probe checks whether it is still functioning correctly. When readiness fails, Kubernetes removes the Pod from the Service's ready endpoints, preventing new traffic from being routed to it. When liveness fails repeatedly, Kubernetes restarts the container.

4) Is a Kubernetes Secret encrypted by default? How would you improve this?

Kubernetes Secrets are not encrypted at rest by default. Their values are Base64-encoded, which is not encryption. Security can be improved by enabling encryption at rest, restricting access with RBAC, and using an external secrets manager.

5) How does this pattern help with hybrid/multi-cloud deployments? What would differ between a real on-prem cluster and a cloud cluster?

Kustomize enables hybrid and multi-cloud deployments by reusing a common Kubernetes configuration (base) while adapting specific settings through overlays.

This ensures consistency across environments, reduces configuration duplication, and simplifies maintenance.

In a real deployment, on-premises and cloud clusters would differ mainly in their infrastructure, networking, storage, security configurations, and resource availability. Cloud environments typically use managed Kubernetes services and cloud-native load balancers, while on-premises environments require more manual infrastructure management.

6) Why did the broken rollout not take down the application?

Kubernetes uses a Rolling Update strategy to progressively replace old Pods with new ones. When the new image failed to start, the new Pod never became ready. Kubernetes therefore kept the three existing healthy Pods running, preventing service interruption.

7) How can we trace a running Pod back to the source code, CI/CD pipeline and code review?

A running Pod can be traced back to its ReplicaSet and Deployment using kubectl describe and Kubernetes owner references.

In our production environment, the Deployment contains annotations identifying the Git commit (369b1fb), the GitHub Actions pipeline run, the responsible team (team-a) and the associated ticket (OPS-123).

The container image tag matches the Git commit SHA. The corresponding GitHub Actions workflow completed successfully and published the Docker image to GHCR.

The commit is linked to Pull Request #1, which was merged into the main branch. However, no reviewer is recorded for this Pull Request.

This provides traceability between the running application, source code and CI/CD execution. For stronger reliability, deployment annotations should be generated automatically by the CI/CD pipeline rather than added manually.

8) Why is manual kubectl edit in production a traceability risk?

Using kubectl edit directly in production bypasses the Git and CI/CD workflow. Changes may be applied without a Git commit, Pull Request review, or automated validation.

This creates configuration drift between the Kubernetes cluster and the manifests stored in the repository. It also makes it harder to understand why a change was made, reproduce it, or safely roll it back.

Although Kubernetes audit logs can record who performed the modification and when, they do not replace Git history and code reviews.

A better approach is to manage configuration changes through version-controlled manifests, reviewed Pull Requests, and automated deployment pipelines, following GitOps principles.

LAB 3 : 

1) What did Terraform propose after you deleted the container by hand? What is this situation called?

After manually deleting the Docker container, Terraform detected that the actual infrastructure no longer matched the declared configuration. It proposed recreating the missing container to restore the desired state. This situation is called infrastructure drift, which occurs when resources are modified outside Terraform.

2) Why should the state file never be committed to Git?
The Terraform state file contains detailed information about the managed infrastructure, including resource identifiers, configuration values and potentially sensitive data such as passwords, tokens or API keys.

Committing it to Git could expose confidential information and create synchronization conflicts between team members. State files should instead be stored securely, ideally in a remote backend with encryption, access controls and state locking.

3) Avantage des dossiers séparés par rapport aux workspaces : chaque environnement possède sa propre configuration et son propre state, ce qui facilite l'isolation, la gestion des accès et réduit les risques de modifier le mauvais environnement.

4) Why is a remote backend with locking essential for a team?

A remote backend provides centralized state storage and enables collaboration. State locking prevents multiple users or CI pipelines from modifying the infrastructure simultaneously, avoiding conflicting updates and state corruption.

5) What information in a state file can be sensitive?

Terraform state files may contain sensitive information such as passwords, API keys, authentication tokens, database credentials, IP addresses and infrastructure configuration details.
Even variables marked as sensitive can have their actual values stored in the state file.
Therefore, Terraform state files should never be committed to Git. They should be stored securely using encryption, restricted access permissions and a remote backend with state locking.

6) What could go wrong if the preview environment is never destroyed? List three mitigations.

If preview environments are not destroyed, they may consume resources unnecessarily, increase infrastructure costs, and create security risks through outdated or exposed applications.

Three mitigations are:
1. Automatically destroy preview environments when their Pull Request is closed or merged.
2. Add expiration labels and schedule periodic cleanup of expired environments.
3. Apply resource quotas and limits to prevent excessive resource consumption.

7) Why run plan on a Pull Request but apply only after merge?

Running terraform plan on a Pull Request allows developers to review infrastructure changes before they are applied. It helps identify unexpected resource creation, modification or deletion. Running apply only after merge ensures that infrastructure changes are reviewed and validated before deployment.

8) Why should a CI pipeline use short-lived credentials (OIDC) rather than long-lived access keys?

Short-lived credentials obtained through OIDC reduce the risk of credential theft and misuse. Unlike long-lived access keys, they expire automatically and do not need to be permanently stored as repository secrets. OIDC also enables more granular access control based on the identity of the CI workflow.

Lab 4

1) Why is it a problem to use a user ID or a full URL containing IDs as a metric label?

Using user IDs or full URLs as metric labels creates **high cardinality**, because every unique label value generates a separate time series in Prometheus.

This increases memory consumption, storage requirements and query processing costs. It can also expose potentially sensitive information.

A better practice is to use normalized route names, such as `/users/:id` instead of `/users/123`, to keep metric cardinality under control.

2) Why log to stdout in JSON rather than to a file in plain text?

Logging to stdout in JSON provides structured, standardized logs that are easier to collect, parse, filter and analyze automatically.

In containerized environments, Docker and Kubernetes can collect stdout logs without requiring applications to manage files inside containers.

JSON formatting also improves troubleshooting by making fields such as timestamps, HTTP status codes, request paths and error levels directly searchable.

This approach facilitates integration with centralized logging solutions and improves observability.

3) The target does not appear. List three things you would check.

If an application target does not appear in Prometheus, I would check:

1. ServiceMonitor configuration: Verify that the ServiceMonitor exists and that its labels and namespace match the selectors configured in Prometheus.
2. Kubernetes Service configuration: Ensure that the Service has the expected labels and that its named port (`http`) matches the port referenced by the ServiceMonitor.
3. Application endpoints: Confirm that the Service has ready Pod endpoints and that the application's `/metrics` endpoint is accessible.

In our lab, the Service initially lacked the required named port, preventing Prometheus from discovering the targets. After correcting it, the targets became visible.

4) Why is the 95th percentile more informative than the average latency?

The 95th percentile (p95) represents the response time below which 95% of requests are completed.

Unlike the average, which can hide slow requests, p95 provides better visibility into the experience of users affected by high latency.

For example, an application may have a low average response time while a significant minority of requests take several seconds.

Monitoring p95 therefore helps identify performance degradation that average latency alone might not reveal.

5) What is alert fatigue and how do the `for:` clause and severity labels help?

Alert fatigue occurs when monitoring systems generate too many notifications, including repetitive or low-priority alerts. This can cause operators to overlook genuinely critical incidents.

The `for:` clause requires a condition to remain true for a specified duration before an alert enters the FIRING state. This reduces unnecessary alerts caused by temporary spikes.

Severity labels, such as `warning` and `critical`, help classify and prioritize incidents.

In our lab, the `HighErrorRate` alert fires only when the HTTP 5xx error ratio exceeds 10% for at least 2 minutes.

6) Why mitigate before finding the root cause?

During an incident, the immediate priority is to restore service availability and minimize user impact.

Finding the exact root cause can require extensive investigation, while mitigation measures such as rolling back to a previously working version can restore normal operation quickly.

In our lab, Kubernetes rollback allowed us to recover from a faulty deployment without first investigating every contributing factor.

Once service stability is restored, the team can perform a detailed root cause analysis and identify preventive improvements.

7) Why must a postmortem be blameless? Give an example of a blameless rewording of "Alex deployed a bad version".

A blameless postmortem focuses on understanding system failures and improving processes rather than assigning personal responsibility.

This approach encourages team members to report incidents transparently, share information and identify underlying weaknesses without fear of punishment.

Instead of writing:

"Alex deployed a bad version."

A blameless formulation would be:

"An invalid application version was deployed because the release process lacked an automated image validation check."

This shifts the focus from individual blame to the missing technical safeguards that allowed the incident to occur.

8) Propose two concrete changes to the pipeline from Sessions 1 to 3 that would have prevented or limited this incident.

1. Automated image validation and smoke tests

Before deployment, the CI/CD pipeline should verify that the specified Docker image tag exists in the container registry.

After deployment, automated smoke tests should check the application's `/health` endpoint and confirm that the Kubernetes rollout completes successfully.

If these checks fail, the pipeline should stop the release and trigger a rollback.

2. Canary deployment with automated monitoring

Instead of deploying a new version to all replicas immediately, the pipeline should first deploy it to a small subset of instances.

Prometheus and Grafana would monitor error rates, response latency and application availability during this initial phase.

If the metrics indicate a problem, the rollout should automatically stop or revert to the previous stable version.

This approach limits the impact of faulty releases and reduces recovery time.