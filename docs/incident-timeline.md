
# Incident Timeline — PostgreSQL Outage

## Incident overview

- Incident ID: INC-001
- Date: 2026-12-15
- Environment: final-dev
- Severity: Critical (simulated)
- Component: PostgreSQL
- Status: Resolved

## Timeline

| Phase | Event |
|---|---|
| T0 | API and PostgreSQL are fully operational. |
| Injection | PostgreSQL deployment is scaled to zero replicas. |
| Impact | API readiness checks fail and both replicas become unavailable. |
| Detection | Prometheus triggers FinalServiceUnavailable. |
| Investigation | Loki is used to identify HTTP 503 responses. |
| Mitigation | PostgreSQL deployment is scaled back to one replica. |
| Recovery | Database connectivity and API readiness are restored. |
| Verification | Health, readiness and database endpoints are tested. |
| All-clear | Prometheus alert returns to INACTIVE. |

## Incident metrics

- Detection delay: Not recorded precisely.
- Recovery duration: Not recorded precisely.
- Alert confirmation window: 1 minute.
- Affected API replicas: 2 out of 2.

## Evidence

- Screen 30: Pre-incident baseline.
- Screen 31: Incident detection.
- Screen 32: Log investigation.
- Screen 33: Service recovery.
- Screen 34: Incident resolved.
