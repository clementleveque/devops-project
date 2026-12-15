
# Centralized Logging

## Architecture

Application and PostgreSQL logs are collected
by Grafana Alloy from the final-dev namespace
and forwarded to Loki.

Grafana Explore provides a centralized interface
for log analysis using LogQL.

## LogQL queries

### Application logs

```logql
{namespace="final-dev", app="myapp"}
```

### HTTP server errors

```logql
{namespace="final-dev", app="myapp"}
| json
| status >= 500
| __error__=""
```

### Database logs

```logql
{namespace="final-dev", app="postgres"}
```

## Incident investigation

Prometheus detects abnormal service behavior.
Grafana visualizes the degradation.
Loki helps identify the affected endpoints,
HTTP status codes and Kubernetes pods.

## Limitations

Loki uses a single instance with 2 GiB of
persistent local storage.

This configuration is suitable for development
and demonstration, but does not provide
production-grade high availability.
