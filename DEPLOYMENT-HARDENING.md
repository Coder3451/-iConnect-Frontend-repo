# Frontend Deployment Hardening Checklist

## Hosting and Transport
- Serve the site over HTTPS only.
- Enable strict transport security (HSTS) at the host level.
- Disable directory listing on static hosts.

## Browser Security Headers
- Add Content-Security-Policy tuned to used CDNs.
- Add X-Content-Type-Options: nosniff.
- Add Referrer-Policy and Permissions-Policy.

## API Connectivity
- Keep API base path behind the same origin when possible.
- Enforce secure cookies and SameSite controls on backend.
- Alert on repeated 408, 429, and 5xx frontend API responses.

## Delivery and Rollback
- Require CI success before deployment.
- Keep versioned build artifacts for rollback.
- Verify core flows after release: login, list writings, save, delete.
