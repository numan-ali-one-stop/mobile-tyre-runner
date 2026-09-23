# Haimio deployment

This application is intended to run as an `external-web` workload on the Haimio Kubernetes app runtime.

## Staging URL

```text
https://mobile-tyre-runner.apps.haimio.co.uk
```

## Platform path

```text
GitHub Actions on dev-01
  -> registry.apps.haimio.co.uk
  -> haimio-apps namespace
  -> dynamic NodePort Service
  -> platform-01 Traefik
  -> HTTPS
```

The shared deployment workflow lives in:

```text
haimio-labs/homelab-platform-services/.github/workflows/kubernetes-app-deploy.yml@main
```

The application listens on port `8080` and exposes `/healthz`.

## Runtime values

The callback endpoint uses:

```text
RESEND_API_KEY
MAIL_FROM
NOTIFY_EMAIL
```

These values belong in the Kubernetes runtime Secret named:

```text
mobile-tyre-runner-runtime
```

Do not commit real values to this repository.

Example administration pattern from a trusted Kubernetes admin host:

```bash
kubectl -n haimio-apps create secret generic mobile-tyre-runner-runtime \
  --from-literal=RESEND_API_KEY='...' \
  --from-literal=MAIL_FROM='Mobile Tyre Runner <leads@mobiletyrerunner.com>' \
  --from-literal=NOTIFY_EMAIL='...' \
  --dry-run=client -o yaml | kubectl apply -f -
```

## Public launch

The first deployment uses the private Haimio staging hostname. Moving `mobiletyrerunner.com` and `www.mobiletyrerunner.com` onto this workload is a separate public-DNS/Traefik cutover and should only be done after the staging deployment is verified.
