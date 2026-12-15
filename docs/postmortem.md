
# Incident Postmortem — INC-001

## Executive summary

A controlled PostgreSQL outage was introduced to
evaluate the application's resilience and the
effectiveness of its observability infrastructure.

The incident was detected through Prometheus,
investigated using Loki and resolved by restoring
the PostgreSQL deployment.

## Impact

- Both API replicas became unavailable.
- Database-dependent requests could not be processed.
- Kubernetes readiness checks failed.
- No persistent volume was intentionally deleted.
- Database records remained available after recovery.

## Root cause

The immediate cause was the intentional scaling
of PostgreSQL to zero replicas.

The underlying architectural weakness is the
dependency on a single PostgreSQL instance.

## Root cause analysis — 5 Whys

1. Why was the API unavailable?
   Both API replicas failed their readiness checks.

2. Why did the readiness checks fail?
   The application could not connect to PostgreSQL.

3. Why was PostgreSQL unreachable?
   Its deployment was scaled to zero replicas.

4. Why was there no alternative database instance?
   PostgreSQL was deployed with a single replica.

5. Why was a single instance sufficient initially?
   The infrastructure was designed for a small
   development environment rather than production
   high availability.

## What went well

- Prometheus detected service unavailability.
- Kubernetes prevented unready pods from receiving
  normal Service traffic.
- Loki provided centralized investigation capabilities.
- PostgreSQL was restored without deleting its PVC.
- API functionality was verified after recovery.

## What could be improved

- Database availability remains a single point
  of failure.
- Recovery requires manual intervention.
- Exact incident timestamps should be recorded.
- HTTP metrics alone cannot measure complete outages.

## Corrective and preventive actions

| Action | Owner role | Target deadline | Status |
|---|---|---|---|
| Add service availability alert | Observability owner | 2026-12-15 | Completed |
| Document recovery procedures | DevOps owner | 2026-12-16 | Completed with this runbook |
| Add automated incident timestamps | DevOps owner | 2026-12-22 | Proposed |
| Implement external availability monitoring | Observability owner | 2026-12-22 | Proposed |
| Evaluate PostgreSQL high availability | Infrastructure owner | 2027-01-15 | Proposed |
| Test database backup and restore | Database owner | 2027-01-15 | Proposed |

## Lessons learned

Multiple API replicas do not guarantee service
availability when a shared dependency remains
a single point of failure.

Effective observability requires both request-based
metrics and independent availability indicators.

## Resolution

The immediate outage was resolved by restoring
the PostgreSQL replica.

The architectural availability risk remains
and requires further improvements.
