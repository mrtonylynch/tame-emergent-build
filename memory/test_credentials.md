# Test credentials (preview)
- Owner/admin: mr.tonylynch@gmail.com (ADMIN_EMAIL; role granted on first sign-in with verified email). No password seeded — owner signs up themselves.
- Stripe sandbox test card: 4242 4242 4242 4242, any future date, any CVC (billing address required on checkout: US, 123 Main St, San Francisco, CA 94103).
- DB: MONGO_URL from backend/.env, DB_NAME=tame_db; collections users, coupons, payment_transactions.

## Clerk dev test users (password for all: Test-pass-12345!, +clerk_test => code 424242). Sign in UI via sign_in_tokens ticket.
| email | role (db.users) | notes |
|---|---|---|
| owner.test+clerk_test@example.com | admin (env preview) | owner coupon tests |
| member.test+clerk_test@example.com | member | 403 on admin routes |
| pay.flow+clerk_test@example.com | member | REAL Stripe sandbox Pro subscription (paid 4242), referred_by ladder.a |
| ladder.a+clerk_test@example.com | member | referrer (code KOdNaiXp); counts Payton (pay.flow) as paying friend -> $3.99 |
| ladder.b+clerk_test@example.com | member | referrer used by pytest ladder test (first name Alpha) |
| ladder.f0..f5+clerk_test@example.com | member | ladder friends of ladder.b; tests reset their referred_by/first_paid_at |
| pro.check+clerk_test@example.com | member | used for already-Pro 400 test (fields reset after) |
