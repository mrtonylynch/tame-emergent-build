# Tame — Railway deployment

This repository is configured for two independent Railway services. Keep the existing Emergent deployment intact until both Railway services have passed the production checks.

## Service 1: Frontend

- Railway service root directory: `/frontend`
- Config file: `/frontend/railway.toml`
- Build: `npm ci && npm run build`
- Start: `npm run preview -- --host 0.0.0.0 --port $PORT`
- Health check: `/`

Required service variable:

- `REACT_APP_BACKEND_URL`: the public HTTPS origin of the Railway backend, with no trailing slash (for example, `https://your-backend.up.railway.app`).

This variable is consumed by Vite at build time. Set it before the frontend build/redeploy. The repository's Vite configuration explicitly permits the `REACT_APP_` prefix.

## Service 2: Backend

- Railway service root directory: `/backend`
- Config file: `/backend/railway.toml`
- Build: `pip install -r requirements.txt`
- Start: `uvicorn server:app --host 0.0.0.0 --port $PORT`
- Health check: `/api/health`

Required service variables:

- `MONGO_URL`: MongoDB connection string.
- `DB_NAME`: database name (the existing app uses `tame_db`).
- `CLERK_PUBLISHABLE_KEY`: Clerk production publishable key (`pk_live_...`).
- `CLERK_SECRET_KEY`: Clerk production secret key.
- `STRIPE_SECRET_KEY`: Stripe live secret key, only when enabling live payments.
- `STRIPE_WEBHOOK_SECRET`: signing secret for the live Stripe webhook.
- `ADMIN_EMAIL`: comma-separated owner/admin email address(es).
- `IDEAS_INBOX`: destination email for Share an idea.
- `EMERGENT_EMAIL_KEY`: email integration key, if retaining the current Emergent-managed email sender.
- `INTEGRATION_PROXY_URL`: optional email integration proxy base URL; defaults in code when omitted.

Do not put secret values in this repository or in frontend variables. Configure them only in Railway's service Variables panel.

## Deployment order

1. Create/attach the backend service with root directory `/backend`; configure its variables and deploy it.
2. Confirm `https://<backend-domain>/api/health` returns JSON with `status: ok`.
3. Create/attach the frontend service with root directory `/frontend`; set `REACT_APP_BACKEND_URL` to the backend's public HTTPS origin and deploy.
4. Configure Clerk's production allowed origins/redirect URLs for the frontend domain. The current backend implements the production Clerk proxy on `/api/__clerk`.
5. Configure the Stripe live webhook to `https://<backend-domain>/api/stripe/webhook` for the subscription events handled by the backend.
6. Test sign-up/sign-in, account profile, checkout, webhook fulfilment, subscription management, referrals, coupons and Share an idea before moving users to Railway.

## Important safeguards

- Do not use Emergent preview keys as production credentials. Configure production Clerk and Stripe credentials in Railway.
- Do not enable live Stripe payments until the live product/price catalog, tax settings, webhook and cancellation flow have been checked.
- The app's journal and core workspace data are stored in each user's browser. This deployment does not migrate browser-local data.
- Keep Emergent available as the rollback/reference environment until Railway has passed end-to-end testing.
- The repository contains a test-credentials reference for preview testing. Never reuse those preview test accounts or credentials as production credentials.
