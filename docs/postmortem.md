# Postmortem — Kubernetes Deployment Failure

## 1. Summary and Impact

During DevOps Lab 4, a deployment failure was deliberately introduced in the `dev` Kubernetes environment by updating the application to an invalid Docker image tag.

Kubernetes attempted to deploy the new version but could not retrieve the image, resulting in an `ErrImagePull` or `ImagePullBackOff` condition.

The rolling update could not complete. Existing healthy replicas remained available, limiting the impact on the application.

The incident was resolved by rolling back the Deployment to its previous working revision.

## 2. Timeline (UTC)

*Replace the placeholders with the actual timestamps recorded during the exercise.*

| Time (UTC) | Event |
|---|---|
| [HH:MM] | Deployment updated with an invalid image tag |
| [HH:MM] | Kubernetes reports an image pull failure |
| [HH:MM] | Deployment failure identified using rollout status and Pod status |
| [HH:MM] | Rollback initiated using `kubectl rollout undo` |
| [HH:MM] | Previous application version restored and verified |

## 3. Root Cause and Contributing Factors

**Root cause:** The Deployment referenced a Docker image tag that did not exist in the container registry.

**Contributing factors:**

- No automated image availability check before deployment.
- No deployment verification gate preventing an unavailable image from reaching Kubernetes.
- Insufficient automated rollback mechanisms.

The earlier `HighErrorRate` alert was triggered separately using the application's simulated `/error` endpoint. It demonstrated HTTP error monitoring, whereas the invalid-image deployment demonstrated Kubernetes rollout failure detection.

## 4. What Went Well

- Kubernetes preserved the previously healthy application replicas.
- The deployment failure was visible through Kubernetes status information.
- The rollout history allowed the previous version to be restored.
- The rollback successfully recovered the deployment.

## 5. What Could Be Improved

- Detect invalid image tags before starting a deployment.
- Automate deployment health verification.
- Improve alerting for unavailable replicas and failed rollouts.
- Reduce reliance on manual rollback procedures.

## 6. Action Items

| Action | Owner | Deadline |
|---|---|---|
| Validate image availability before deployment | DevOps team | Before next release |
| Add post-deployment smoke tests | Development team | Before next release |
| Implement automated rollback on failed rollout | DevOps team | To be scheduled |
| Add alerts for failed deployments and unavailable replicas | Monitoring team | To be scheduled |

## 7. Conclusion

This incident demonstrated the importance of automated deployment validation, observability and rollback mechanisms.

Kubernetes reduced the impact by preserving healthy replicas, but preventive CI/CD controls and stronger monitoring would help detect and resolve similar incidents more efficiently.