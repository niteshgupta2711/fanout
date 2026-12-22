# MLOps

Twelve chapters follow one small delivery-time model from a notebook to a monitored service. The Lab download rebuilds the main ideas: save `lab.py` and run `python3 lab.py`, or name one section, such as `python3 lab.py dag`. It uses only Python's standard library.

| Chapter | What you learn to do | Module 11 coverage |
|---|---|---|
| 1. What MLOps is for | Contracts, lineage, fingerprints, a release bundle | 11.01, 11.20 |
| 2. Git | Staging, undo, conflicts, bisect, how objects are stored | 11.02 |
| 3. Python that survives the notebook | Classes, state, packaging, repeatable runs, safe saving | 11.03 |
| 4. Versions for data and pipelines | DVC pointers, remotes, pipelines, parameters | 11.04, 11.05, 11.22 |
| 5. Experiments you can find again | MLflow runs, stores, DagsHub, registry | 11.06, 11.21 |
| 6. From a database to a prepared row | MongoDB, ingestion, validation, transformation, leakage | 11.09 to 11.12 |
| 7. Decide which model may serve | F1, gates, S3, stale comparisons, A/B tests | 11.13, 11.23 |
| 8. Pack it and serve it | Docker, FastAPI, response time under load | 11.08, 11.14 |
| 9. Automatic checks and releases | Tests, GitHub Actions, AWS, OIDC, canary | 11.07, 11.15, 11.23 |
| 10. Many copies that repair themselves | Kubernetes, probes, rollouts, scaling, EKS | 11.16, 11.17, 11.24 |
| 11. Seeing what happens | Prometheus, rates, percentiles, alerts, Grafana | 11.18, 11.19, 11.25 |
| 12. Keep it right for years | Drift, late labels, incidents, LLM systems, capstone | 11.20 and beyond the module |

## What was run and what was not

The Git, scikit-learn and Python examples were run while writing, and `lab.py` reproduces the calculations. The Docker, Kubernetes, DVC, MLflow, MongoDB, FastAPI, Prometheus and AWS commands were not run here. They follow the course notes and the official documentation, checked in December 2026. Versions, defaults and prices change, so check the pages below before you rely on them.

## References

- Google Cloud, MLOps levels: https://docs.cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning
- Sculley et al., Hidden Technical Debt in Machine Learning Systems: https://papers.nips.cc/paper/5656-hidden-technical-debt-in-machine-learning-systems
- Pro Git book: https://git-scm.com/book
- DVC, reproducing pipelines: https://doc.dvc.org/command-reference/repro
- DVC, dvc.yaml files: https://doc.dvc.org/user-guide/project-structure/dvcyaml-files
- MLflow tracking: https://mlflow.org/docs/latest/ml/tracking/
- MLflow registry workflow: https://mlflow.org/docs/latest/ml/model-registry/workflow/
- scikit-learn, common pitfalls: https://scikit-learn.org/stable/common_pitfalls.html
- scikit-learn, saving models: https://scikit-learn.org/stable/model_persistence.html
- MongoDB find: https://www.mongodb.com/docs/manual/reference/method/db.collection.find/
- S3 versioning: https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html
- S3 conditional writes: https://docs.aws.amazon.com/AmazonS3/latest/userguide/conditional-writes.html
- Docker build best practices: https://docs.docker.com/build/building/best-practices/
- Docker port publishing: https://docs.docker.com/engine/network/port-publishing/
- FastAPI lifespan events: https://fastapi.tiangolo.com/advanced/events/
- FastAPI async and threads: https://fastapi.tiangolo.com/async/
- GitHub, required status checks: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/defining-the-mergeability-of-pull-requests/troubleshooting-required-status-checks
- GitHub OIDC reference: https://docs.github.com/en/actions/reference/security/oidc
- Kubernetes probes: https://kubernetes.io/docs/concepts/workloads/pods/probes/
- Kubernetes Deployments: https://kubernetes.io/docs/concepts/workloads/controllers/deployment/
- Kubernetes autoscaling: https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/
- Amazon EKS pricing: https://aws.amazon.com/eks/pricing/
- EKS Kubernetes versions: https://docs.aws.amazon.com/eks/latest/userguide/kubernetes-versions.html
- Prometheus functions: https://prometheus.io/docs/prometheus/latest/querying/functions/
- Prometheus rule tests: https://prometheus.io/docs/prometheus/latest/configuration/unit_testing_rules/
- Google SRE Workbook, alerting on SLOs: https://sre.google/workbook/alerting-on-slos/
