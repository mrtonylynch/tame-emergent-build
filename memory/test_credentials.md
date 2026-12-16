# Test credentials (preview)
- Owner/admin: mr.tonylynch@gmail.com (ADMIN_EMAIL; role granted on first sign-in with verified email). No password seeded — owner signs up themselves.
- Test users: create via Clerk backend API with +clerk_test emails (code 424242), e.g. owner.test+clerk_test@example.com (set role "admin" in db.users for owner tests), member.test+clerk_test@example.com.
- Stripe sandbox test card: 4242 4242 4242 4242, any future date, any CVC.
- DB: MONGO_URL from backend/.env, DB_NAME=tame_db; collections users, coupons, payment_transactions.
