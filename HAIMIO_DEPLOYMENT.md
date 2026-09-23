# Haimio deployment

This repository is deployed as an `external-web` workload through the shared Haimio Kubernetes delivery workflow.

## Staging/private URL

```text
https://mobile-tyre-runner.apps.haimio.co.uk
```

The shared workflow:

1. builds the Docker image on the `dev-01` self-hosted runner;
2. publishes it to `registry.apps.haimio.co.uk`;
3. deploys an immutable image digest to namespace `haimio-apps`;
4. creates a dynamic NodePort Service;
5. publishes the Traefik route on `platform-01`;
6. verifies `/healthz` through both the NodePort and HTTPS route.

## Runtime secret

The callback form requires these values in the Kubernetes Secret `mobile-tyre-runner-runtime` in namespace `haimio-apps`:

```text
RESEND_API_KEY
MAIL_FROM
NOTIFY_EMAIL
```

Do not commit real values. The deployment can start with an empty runtime Secret, but callback email delivery will not work until the values are populated.

Example administrative update from a machine with the cluster admin kubeconfig:

```bash
kubectl -n haimio-apps create secret generic mobile-tyre-runner-runtime \
  --from-literal=RESEND_API_KEY='<secret>' \
  --from-literal=MAIL_FROM='Mobile Tyre Runner <leads@mobiletyrerunner.com>' \
  --from-literal=NOTIFY_EMAIL='<destination-email>' \
  --dry-run=client -o yaml | kubectl apply -f -

kubectl -n haimio-apps rollout restart deployment/mobile-tyre-runner
kubectl -n haimio-apps rollout status deployment/mobile-tyre-runner
```

## Public-domain cutover

The staging route intentionally uses the existing trusted `*.apps.haimio.co.uk` platform contract. `mobiletyrerunner.com` and `www.mobiletyrerunner.com` should be cut over only after the staging deployment, callback email, and privacy-policy placeholders are validated. Public-domain TLS/routing is a separate edge configuration from the platform's default `apps.haimio.co.uk` wildcard route.
