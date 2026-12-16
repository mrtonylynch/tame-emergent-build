# Billing / referral / coupon API tests for Tame (Clerk auth + Stripe sandbox)
import secrets
from datetime import date, timedelta
import pytest
import requests
from conftest import BASE_URL, get_or_create_user, client_for

RUN = secrets.token_hex(3).upper()


# ---- auth ----
class TestAuth:
    def test_me_requires_token(self):
        assert requests.get(f"{BASE_URL}/api/me").status_code == 401
        assert requests.get(f"{BASE_URL}/api/billing/summary").status_code == 401
        assert requests.get(f"{BASE_URL}/api/me", headers={"Authorization": "Bearer junk"}).status_code == 401

    def test_me_and_summary_with_token(self, member_user):
        c = member_user["client"]
        r = c.get(f"{BASE_URL}/api/me")
        assert r.status_code == 200
        d = r.json()
        assert d["role"] == "member" and d["is_owner"] is False
        assert d["email"] == "member.test+clerk_test@example.com"
        assert isinstance(d["referral_code"], str) and len(d["referral_code"]) >= 6
        s = c.get(f"{BASE_URL}/api/billing/summary").json()
        assert s["base_cents"] == 499 and s["max_friends"] == 5
        assert s["referral_code"] == d["referral_code"]

    def test_admin_me(self, admin_user):
        d = admin_user["client"].get(f"{BASE_URL}/api/me").json()
        assert d["role"] == "admin" and d["is_owner"] is True


# ---- checkout ----
class TestCheckout:
    def test_checkout_creates_session(self, member_user, db):
        db.users.update_one({"user_id": member_user["id"]}, {"$set": {"coupon_code": None}})
        r = member_user["client"].post(f"{BASE_URL}/api/billing/checkout", json={"origin_url": BASE_URL})
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["checkout_url"].startswith("https://checkout.stripe.com")
        tx = db.payment_transactions.find_one({"session_id": d["session_id"]})
        assert tx["status"] == "initiated" and tx["payment_status"] == "pending"
        assert tx["amount_cents"] == 499 and tx["lookup_key"] == "pro_monthly"
        st = requests.get(f"{BASE_URL}/api/payments/status/{d['session_id']}").json()
        assert set(st) == {"session_id", "status", "payment_status"} and st["payment_status"] == "pending"

    def test_checkout_amount_field_ignored(self, member_user, db):
        r = member_user["client"].post(f"{BASE_URL}/api/billing/checkout",
                                       json={"origin_url": BASE_URL, "amount": 1, "price": 1})
        assert r.status_code == 200
        assert db.payment_transactions.find_one({"session_id": r.json()["session_id"]})["amount_cents"] == 499

    def test_checkout_bad_origin(self, member_user):
        r = member_user["client"].post(f"{BASE_URL}/api/billing/checkout", json={"origin_url": "https://evil.com"})
        assert r.status_code == 400

    def test_checkout_invalid_coupon(self, member_user):
        r = member_user["client"].post(f"{BASE_URL}/api/billing/checkout",
                                       json={"origin_url": BASE_URL, "coupon_code": "NOPE_" + RUN})
        assert r.status_code == 400

    def test_unknown_session_404(self):
        assert requests.get(f"{BASE_URL}/api/payments/status/cs_test_unknown").status_code == 404

    def test_webhook_fake_400(self, db):
        r = requests.post(f"{BASE_URL}/api/stripe/webhook", data='{"id":"evt_fake","type":"checkout.session.completed"}',
                          headers={"Content-Type": "application/json"})
        assert r.status_code == 400
        r = requests.post(f"{BASE_URL}/api/stripe/webhook", data="not json")
        assert r.status_code == 400

    def test_already_pro_400(self, db):
        u = get_or_create_user("pro.check+clerk_test@example.com", "Prochk")
        c = client_for(u["id"])
        db.users.update_one({"user_id": u["id"]}, {"$set": {"subscription_status": "active", "subscription_id": "sub_fake_test"}})
        try:
            r = c.post(f"{BASE_URL}/api/billing/checkout", json={"origin_url": BASE_URL})
            assert r.status_code == 400 and "already" in r.text.lower()
        finally:
            db.users.update_one({"user_id": u["id"]}, {"$set": {"subscription_status": None, "subscription_id": None}})


# ---- admin coupons ----
@pytest.fixture(scope="class")
def made_codes(db):
    codes = []
    yield codes
    for c in codes:
        db.coupons.delete_one({"code": c})


class TestCoupons:
    def test_member_forbidden(self, member_user):
        c = member_user["client"]
        assert c.get(f"{BASE_URL}/api/admin/coupons").status_code == 403
        assert c.post(f"{BASE_URL}/api/admin/coupons", json={"code": "X" + RUN, "kind": "percent", "value": 10}).status_code == 403
        assert c.patch(f"{BASE_URL}/api/admin/coupons/ANY", json={"active": False}).status_code == 403
        assert requests.get(f"{BASE_URL}/api/admin/coupons").status_code == 401

    def test_create_validate(self, admin_user, made_codes):
        a = admin_user["client"]
        code = f"TEST_PCT_{RUN}"
        r = a.post(f"{BASE_URL}/api/admin/coupons", json={"code": code.lower(), "kind": "percent", "value": 20})
        assert r.status_code == 200, r.text
        made_codes.append(code)
        assert r.json()["code"] == code and r.json()["active"] is True and r.json()["uses"] == 0
        assert a.post(f"{BASE_URL}/api/admin/coupons", json={"code": code, "kind": "percent", "value": 20}).status_code == 400
        assert a.post(f"{BASE_URL}/api/admin/coupons", json={"code": "P101" + RUN, "kind": "percent", "value": 101}).status_code == 400
        assert a.post(f"{BASE_URL}/api/admin/coupons", json={"code": "BAD CODE", "kind": "percent", "value": 5}).status_code == 400
        assert a.post(f"{BASE_URL}/api/admin/coupons", json={"code": "Z" + RUN, "kind": "percent", "value": 0}).status_code == 422
        amt = f"TEST_AMT_{RUN}"
        r = a.post(f"{BASE_URL}/api/admin/coupons", json={"code": amt, "kind": "amount", "value": 1.5, "max_uses": 1})
        assert r.status_code == 200 and r.json()["value"] == 150
        made_codes.append(amt)
        past = f"TEST_OLD_{RUN}"
        r = a.post(f"{BASE_URL}/api/admin/coupons", json={"code": past, "kind": "percent", "value": 10,
                                                          "ends_at": (date.today() - timedelta(days=2)).isoformat()})
        assert r.status_code == 200
        made_codes.append(past)
        listed = {c["code"] for c in a.get(f"{BASE_URL}/api/admin/coupons").json()}
        assert {code, amt, past} <= listed

    def test_member_apply_toggle_maxuses(self, admin_user, member_user, db, made_codes):
        a, m = admin_user["client"], member_user["client"]
        code, amt, past = f"TEST_PCT_{RUN}", f"TEST_AMT_{RUN}", f"TEST_OLD_{RUN}"
        try:
            assert m.post(f"{BASE_URL}/api/billing/coupon", json={"code": code.lower()}).status_code == 200
            s = m.get(f"{BASE_URL}/api/billing/summary").json()
            assert s["coupon"]["code"] == code and s["coupon"]["live"] is True
            assert s["price_cents"] == 499 - round(499 * 0.2)
            # uses count
            row = [c for c in a.get(f"{BASE_URL}/api/admin/coupons").json() if c["code"] == code][0]
            assert row["uses"] == 1
            # toggle off
            r = a.patch(f"{BASE_URL}/api/admin/coupons/{code}", json={"active": False})
            assert r.status_code == 200 and r.json()["active"] is False
            s = m.get(f"{BASE_URL}/api/billing/summary").json()
            assert s["coupon"]["live"] is False and s["price_cents"] == 499
            assert m.post(f"{BASE_URL}/api/billing/checkout", json={"origin_url": BASE_URL, "coupon_code": code}).status_code == 400
            a.patch(f"{BASE_URL}/api/admin/coupons/{code}", json={"active": True})
            # past end date not live
            assert m.post(f"{BASE_URL}/api/billing/coupon", json={"code": past}).status_code == 400
            # max uses: admin takes the single slot, member is refused
            assert a.post(f"{BASE_URL}/api/billing/coupon", json={"code": amt}).status_code == 200
            r = m.post(f"{BASE_URL}/api/billing/coupon", json={"code": amt})
            assert r.status_code == 400 and "limit" in r.text.lower()
            # checkout with coupon -> amount reflects discount
            r = m.post(f"{BASE_URL}/api/billing/checkout", json={"origin_url": BASE_URL, "coupon_code": code})
            assert r.status_code == 200, r.text
            tx = db.payment_transactions.find_one({"session_id": r.json()["session_id"]})
            assert tx["amount_cents"] == 399 and tx["discount_cents"] == 100
            assert m.delete(f"{BASE_URL}/api/billing/coupon").status_code == 200
            assert m.get(f"{BASE_URL}/api/billing/summary").json()["coupon"] is None
        finally:
            db.users.update_many({"user_id": {"$in": [admin_user["id"], member_user["id"]]}}, {"$set": {"coupon_code": None}})


# ---- referral ladder ----
class TestReferralLadder:
    def test_ladder(self, db, admin_user):
        A = get_or_create_user("ladder.b+clerk_test@example.com", "Alpha")
        ca = client_for(A["id"])
        names = ["Bea", "Cal", "Dee", "Eli", "Fay", "Gus"]
        friends = [get_or_create_user(f"ladder.f{i}+clerk_test@example.com", n) for i, n in enumerate(names)]
        fids = [f["id"] for f in friends]
        clients = [client_for(fid) for fid in fids]
        db.users.update_many({"user_id": {"$in": fids + [A["id"]]}},
                             {"$set": {"referred_by": None, "first_paid_at": None, "subscription_status": None, "coupon_code": None}})
        code = ca.get(f"{BASE_URL}/api/me").json()["referral_code"]
        # self-claim ignored
        assert ca.post(f"{BASE_URL}/api/referrals/claim", json={"code": code}).json()["claimed"] is False
        for c in clients:
            r = c.post(f"{BASE_URL}/api/referrals/claim", json={"code": code}).json()
            assert r["claimed"] is True and r["referrer"] == "Alpha"
        # second claim ignored
        assert clients[0].post(f"{BASE_URL}/api/referrals/claim", json={"code": code}).json()["claimed"] is False
        s = ca.get(f"{BASE_URL}/api/billing/summary").json()
        assert s["friends_pending"] == 6 and s["friends_counted"] == 0 and s["price_cents"] == 499
        # active sub but no first paid -> not counted
        db.users.update_one({"user_id": fids[0]}, {"$set": {"subscription_status": "active"}})
        assert ca.get(f"{BASE_URL}/api/billing/summary").json()["price_cents"] == 499
        from datetime import datetime, timezone
        expected = [399, 299, 199, 99, 0, 0]
        for i, fid in enumerate(fids):
            db.users.update_one({"user_id": fid}, {"$set": {"first_paid_at": datetime.now(timezone.utc), "subscription_status": "active"}})
            s = ca.get(f"{BASE_URL}/api/billing/summary").json()
            assert s["price_cents"] == expected[i], (i, s)
            assert s["friends_counted"] == min(i + 1, 5)
        assert s["friends_pending"] == 0 and "Bea" in s["friends"]
        # cancel two friends -> 4 counted -> 99
        db.users.update_many({"user_id": {"$in": fids[:2]}}, {"$set": {"subscription_status": "canceled"}})
        s = ca.get(f"{BASE_URL}/api/billing/summary").json()
        assert s["friends_counted"] == 4 and s["price_cents"] == 99 and "Bea" not in s["friends"]
        # combined referral + coupon floors at 0
        acl = admin_user["client"]
        cc = f"TEST_COMB_{RUN}"
        assert acl.post(f"{BASE_URL}/api/admin/coupons", json={"code": cc, "kind": "amount", "value": 3}).status_code == 200
        try:
            assert ca.post(f"{BASE_URL}/api/billing/coupon", json={"code": cc}).status_code == 200
            s = ca.get(f"{BASE_URL}/api/billing/summary").json()
            assert s["price_cents"] == 0
        finally:
            db.users.update_one({"user_id": A["id"]}, {"$set": {"coupon_code": None}})
            db.coupons.delete_one({"code": cc})
            db.users.update_many({"user_id": {"$in": fids}},
                                 {"$set": {"referred_by": None, "first_paid_at": None, "subscription_status": None}})
