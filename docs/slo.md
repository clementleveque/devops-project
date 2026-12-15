
# Service Level Objectives (SLO)

## Service scope

The monitored service is the Node.js API deployed in
the final-dev Kubernetes namespace.

## Service Level Indicators (SLI)

| SLI | Measurement |
|---|---|
| Request success rate | Percentage of HTTP requests without a 5xx response |
| Latency | Percentage of HTTP requests completed within 500 ms |

## Service Level Objectives

| Objective | Target | Evaluation window |
|---|---|---|
| Request success rate | >= 99% | 30 days |
| Request latency below 500 ms | >= 95% | 30 days |

## Alerting rules

| Alert | Threshold | Duration | Severity |
|---|---|---|---|
| FinalHighErrorRate | HTTP 5xx rate > 5% | 1 minute | Critical |
| FinalHighLatency | P95 latency > 500 ms | 1 minute | Warning |

Both alerts use a 2-minute observation window.

## Validation

Controlled failures and delays are generated using
the /error and /slow endpoints.

Prometheus detects the degradation and Grafana
visualizes its impact on the Golden Signals.

## Limitations

The SLOs are proposed targets, not demonstrated
30-day compliance results.

HTTP request metrics do not measure complete service
outages when no requests reach the application.

Synthetic failures are included during demonstration
tests and should be excluded from production SLO
measurements.

CPU usage relative to its limit is used as a proxy
for resource saturation.
