
# Operational Runbook

## Environment

- Kubernetes context: kind-devops-lab
- Application namespace: final-dev
- Monitoring namespace: monitoring
- Application deployment: myapp
- Database deployment: postgres

## Monitoring access

- Application: http://localhost:3006
- Prometheus: http://localhost:9091
- Grafana: http://localhost:3008

Local port forwarding must be active.

## Scenario 1 — Database outage

### Symptoms

- FinalServiceUnavailable alert is firing.
- API replicas are not ready.
- HTTP 503 responses appear in application logs.

### Diagnosis

```bash
kubectl --context kind-devops-lab get pods -n final-dev
kubectl --context kind-devops-lab get deployments -n final-dev
kubectl --context kind-devops-lab get pvc -n final-dev
```

Check PostgreSQL logs if its pod exists:

```bash
kubectl --context kind-devops-lab logs deployment/postgres -n final-dev --tail=50
```

Query Loki:

```logql
{namespace="final-dev", app="myapp"}
| json
| status = 503
| __error__=""
```

### Recovery

If PostgreSQL was scaled down unintentionally:

```bash
kubectl --context kind-devops-lab scale deployment/postgres --replicas=1 -n final-dev
kubectl --context kind-devops-lab rollout status deployment/postgres -n final-dev --timeout=180s
kubectl --context kind-devops-lab rollout status deployment/myapp -n final-dev --timeout=180s
```

Do not delete the PostgreSQL PVC.

### Verification

```bash
curl http://localhost:3006/health
curl http://localhost:3006/ready
curl http://localhost:3006/items
```

Confirm that both API replicas are ready and
FinalServiceUnavailable returns to INACTIVE.

## Scenario 2 — High error rate or latency

### Symptoms

- FinalHighErrorRate is firing.
- FinalHighLatency is firing.
- Grafana shows increased errors or response times.

### Diagnosis

Inspect the Golden Signals dashboard:

- Request rate.
- HTTP error rate.
- P95 latency.
- CPU usage relative to limits.

Identify failing requests in Loki:

```logql
{namespace="final-dev", app="myapp"}
| json
| status >= 500
| __error__=""
```

Inspect slow requests:

```logql
{namespace="final-dev", app="myapp"}
| json
| duration_ms > 500
| __error__=""
```

Check the deployment history:

```bash
kubectl --context kind-devops-lab rollout history deployment/myapp -n final-dev
```

### Mitigation

- Stop synthetic fault-injection traffic if active.
- Identify the affected endpoint.
- Check database connectivity and resource usage.
- If a recent release is confirmed as the cause,
  consider rolling back to a known healthy revision.

```bash
kubectl --context kind-devops-lab rollout undo deployment/myapp -n final-dev
kubectl --context kind-devops-lab rollout status deployment/myapp -n final-dev
```

Only perform a rollback when a known healthy
previous revision exists.

### Verification

- Confirm successful API responses.
- Confirm error rate and latency return below
  their alert thresholds under normal traffic.
- Confirm alerts return to INACTIVE.

## Incident closure

- Record injection, detection and recovery timestamps.
- Document impact and root cause.
- Update the incident timeline and postmortem.
- Assign corrective actions and deadlines.
- Preserve relevant monitoring evidence.
