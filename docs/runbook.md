# Runbook - HighErrorRate

## Alert description
The HighErrorRate alert fires when more than 10% of HTTP requests return a 5xx status code for at least 2 minutes.

Severity: critical
Environment: dev

## Symptoms
- Increased HTTP 500 responses.
- Elevated error ratio in Grafana.
- HighErrorRate alert firing in Prometheus.

## Initial checks
Check application health and recent logs:

kubectl get pods -n dev
kubectl get deployment myapp -n dev
kubectl logs deployment/myapp -n dev --tail=50

Check deployment history:

kubectl rollout history deployment/myapp -n dev

## Mitigation
If a recent deployment caused the incident, restore the previous healthy version:

kubectl rollout undo deployment/myapp -n dev
kubectl rollout status deployment/myapp -n dev

Verify that the error ratio decreases in Grafana and that the alert returns to normal.

## Escalation
If the rollback does not resolve the incident, escalate to the application or infrastructure team.

## Post-incident review
Record the incident timeline, impact, root cause, contributing factors and preventive actions in a blameless postmortem.
