import json
import logging
import os
import re
import secrets
from datetime import datetime, timezone
from typing import Literal, Optional
from urllib.parse import urlparse

import requests
import stripe
from fastapi import APIRouter, Depends, HTTPException, Request
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
from pymongo import ReturnDocument
from pymongo.errors import DuplicateKeyError
from starlette.concurrency import run_in_threadpool

try:
    from backend.clerk_auth import require_user
except ModuleNotFoundError:
    from clerk_auth import require_user

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api")
db = AsyncIOMotorClient(os.environ["MONGO_URL"])[os.environ["DB_NAME"]]

TAX_MODE = "full"
PAID = ("paid", "no_payment_required")
OPEN = ["pending", "failed", "expired"]
LIVE_SUBS = ("active", "trialing", "past_due")
BASE_CENTS = 499
PER_FRIEND_CENTS = 100
MAX_FRIENDS = 5
PRO_LOOKUP = "pro_monthly"
CATALOG = [
    {"emergent_product_id": "forward_motion_pro", "name": "Forward Motion Pro", "tax_code": "txcd_10103001",
     "prices": [{"lookup_key": PRO_LOOKUP, "amount": BASE_CENTS, "currency": "usd", "interval": "month"}]},
]
CATALOG_IDS = {e["emergent_product_id"] for e in CATALOG}
ENV = "live" if os.environ.get("CLERK_PUBLISHABLE_KEY", "").startswith("pk_live_") else "preview"


def now():
    return datetime.now(timezone.utc)


def stripe_ready() -> None:
    key = os.environ.get("STRIPE_SECRET_KEY")
    if not key:
        raise HTTPException(503, "Payments are not configured yet")
    stripe.api_key = key


# ---------- catalog ----------

def sync_catalog() -> None:
    products = {p.to_dict().get("metadata", {}).get("emergent_product_id"): p
                for p in stripe.Product.list(active=True).auto_paging_iter()}
    for entry in CATALOG:
        product = products.get(entry["emergent_product_id"]) or stripe.Product.create(
            name=entry["name"], tax_code=entry["tax_code"],
            metadata={"managed_by": "emergent", "emergent_product_id": entry["emergent_product_id"]})
        for p in entry["prices"]:
            found = stripe.Price.list(lookup_keys=[p["lookup_key"]], active=True, limit=1).data
            if found and found[0].product != product.id:
                logger.error("lookup_key %s held by another product", p["lookup_key"])
                continue
            if found and (found[0].unit_amount != p["amount"] or found[0].currency != p["currency"]):
                stripe.Price.modify(found[0].id, active=False)
                found = []
            if not found:
                kw = dict(product=product.id, unit_amount=p["amount"], currency=p["currency"],
                          lookup_key=p["lookup_key"], transfer_lookup_key=True)
                if p.get("interval"):
                    kw["recurring"] = {"interval": p["interval"]}
                stripe.Price.create(**kw)


async def on_startup():
    await db.users.create_index("user_id", unique=True)
    await db.users.create_index("referral_code", unique=True, sparse=True)
    await db.coupons.create_index("code", unique=True)
    if os.environ.get("STRIPE_MODE") == "live" or not os.environ.get("STRIPE_SECRET_KEY"):
        return
    stripe_ready()
    try:
        await run_in_threadpool(sync_catalog)
    except stripe.StripeError as e:
        logger.error("Stripe catalog sync failed: %s", e)


def create_session(kwargs: dict):
    if TAX_MODE == "full":
        try:
            return stripe.checkout.Session.create(**kwargs, managed_payments={"enabled": True})
        except stripe.InvalidRequestError as e:
            if "managed payments" not in str(e).lower() and "ineligible" not in str(e).lower():
                raise
    if TAX_MODE != "diy":
        if stripe.tax.Settings.retrieve().status == "active":
            return stripe.checkout.Session.create(**kwargs, automatic_tax={"enabled": True},
                                                  billing_address_collection="required")
        logger.warning("Stripe Tax is not set up (head office address in Stripe Tax settings); no tax charged")
    return stripe.checkout.Session.create(**kwargs)


# ---------- members ----------

def _admin_emails() -> set:
    return {e.strip().lower() for e in os.environ.get("ADMIN_EMAIL", "").split(",") if e.strip()}


def _clerk_profile(user_id: str) -> dict:
    r = requests.get(f"https://api.clerk.com/v1/users/{user_id}", timeout=10,
                     headers={"Authorization": f"Bearer {os.environ['CLERK_SECRET_KEY']}", "User-Agent": "emergent-app"})
    r.raise_for_status()
    data = r.json()
    emails = data.get("email_addresses") or []
    primary = next((e for e in emails if e["id"] == data.get("primary_email_address_id")), emails[0] if emails else None)
    email = (primary or {}).get("email_address", "")
    admins = _admin_emails()
    is_admin = any(e["email_address"].lower() in admins and (e.get("verification") or {}).get("status") == "verified"
                   for e in emails)
    first = (data.get("first_name") or "").strip() or (email.split("@")[0].split(".")[0].capitalize() if email else "Friend")
    return {"email": email, "first_name": first, "role": "admin" if is_admin else "member"}


async def current_member(user: dict = Depends(require_user)) -> dict:
    uid = user["user_id"]
    member = await db.users.find_one({"user_id": uid}, {"_id": 0})
    if member is None or not member.get("role"):
        profile = await run_in_threadpool(_clerk_profile, uid)
        try:
            member = await db.users.find_one_and_update(
                {"user_id": uid},
                {"$set": profile, "$setOnInsert": {"user_id": uid, "referral_code": secrets.token_urlsafe(6).replace("-", "x").replace("_", "y"),
                                                     "created_at": now(), "referred_by": None, "first_paid_at": None}},
                upsert=True, projection={"_id": 0}, return_document=ReturnDocument.AFTER)
        except DuplicateKeyError:
            member = await db.users.find_one({"user_id": uid}, {"_id": 0})
    if member.get("env") != ENV:
        await db.users.update_one({"user_id": uid}, {"$set": {"env": ENV}})
    return {**member, "env": ENV, "role": "admin" if member.get("role") == "admin" else "member"}


async def require_owner(member: dict = Depends(current_member)) -> dict:
    if member["role"] != "admin":
        raise HTTPException(403, "Not allowed")
    return member


# ---------- pricing ----------

def coupon_is_live(c: Optional[dict]) -> bool:
    if not c or not c.get("active"):
        return False
    ends = c.get("ends_at")
    return not (ends and now().date().isoformat() > ends)


def coupon_cents(c: Optional[dict]) -> int:
    if not coupon_is_live(c):
        return 0
    if c["kind"] == "percent":
        return round(BASE_CENTS * c["value"] / 100)
    return int(c["value"])


async def paying_friends(uid: str) -> list:
    return await db.users.find(
        {"referred_by": uid, "first_paid_at": {"$ne": None}, "subscription_status": {"$in": ["active", "trialing"]}},
        {"_id": 0, "first_name": 1}).to_list(100)


async def pricing_for(member: dict) -> dict:
    friends = await paying_friends(member["user_id"])
    coupon = await db.coupons.find_one({"code": member["coupon_code"]}, {"_id": 0}) if member.get("coupon_code") else None
    counted = min(len(friends), MAX_FRIENDS)
    off = min(BASE_CENTS, counted * PER_FRIEND_CENTS + coupon_cents(coupon))
    return {"friends": friends, "counted": counted, "coupon": coupon, "off_cents": off, "price_cents": BASE_CENTS - off}


def ensure_stripe_coupon(off: int) -> str:
    cid = f"tame_off_{off}"
    try:
        stripe.Coupon.retrieve(cid)
    except stripe.InvalidRequestError:
        stripe.Coupon.create(id=cid, amount_off=off, currency="usd", duration="forever", name=f"Tame discount ${off / 100:.2f}")
    return cid


async def apply_discount(uid: Optional[str]) -> None:
    """Sync the member's Stripe subscription discount with referrals + coupon; affects the next bill."""
    if not uid:
        return
    member = await db.users.find_one({"user_id": uid}, {"_id": 0})
    if not member or not member.get("subscription_id") or member.get("subscription_status") not in LIVE_SUBS:
        return
    off = (await pricing_for(member))["off_cents"]
    if member.get("discount_cents", 0) == off:
        return
    stripe_ready()
    try:
        if off:
            cid = await run_in_threadpool(ensure_stripe_coupon, off)
            await run_in_threadpool(stripe.Subscription.modify, member["subscription_id"], discounts=[{"coupon": cid}])
        else:
            await run_in_threadpool(stripe.Subscription.modify, member["subscription_id"], discounts="")
    except stripe.StripeError as e:
        logger.error("Could not update discount for %s: %s", uid, e)
        return
    await db.users.update_one({"user_id": uid}, {"$set": {"discount_cents": off, "updated_at": now()}})


async def coupon_uses(code: str) -> int:
    return await db.users.count_documents({"coupon_code": code})


async def validate_coupon(code: str, member: dict) -> dict:
    c = await db.coupons.find_one({"code": code.strip().upper()}, {"_id": 0})
    if not coupon_is_live(c):
        raise HTTPException(400, "That code isn't active")
    if member.get("coupon_code") != c["code"] and c.get("max_uses") and await coupon_uses(c["code"]) >= c["max_uses"]:
        raise HTTPException(400, "That code has reached its limit")
    return c


def period_end(sub: dict):
    items = (sub.get("items") or {}).get("data") or []
    return sub.get("current_period_end") or (items[0].get("current_period_end") if items else None)


# ---------- member routes ----------

@router.get("/me")
async def me(member: dict = Depends(current_member)):
    return {k: member.get(k) for k in ("user_id", "email", "first_name", "role", "referral_code")} | {
        "is_owner": member["role"] == "admin"}


@router.get("/billing/summary")
async def billing_summary(member: dict = Depends(current_member)):
    p = await pricing_for(member)
    pending = await db.users.count_documents({"referred_by": member["user_id"], "first_paid_at": None})
    c = p["coupon"]
    return {
        "is_pro": member.get("subscription_status") in ("active", "trialing"),
        "subscription_status": member.get("subscription_status"),
        "cancel_at_period_end": bool(member.get("cancel_at_period_end")),
        "current_period_end": member.get("current_period_end"),
        "base_cents": BASE_CENTS,
        "price_cents": p["price_cents"],
        "friends_counted": p["counted"],
        "friends": [f["first_name"] for f in p["friends"]],
        "friends_pending": pending,
        "max_friends": MAX_FRIENDS,
        "referral_code": member.get("referral_code"),
        "coupon": {"code": c["code"], "live": coupon_is_live(c), "kind": c["kind"], "value": c["value"]} if c else None,
    }


class ClaimRequest(BaseModel):
    code: str = Field(min_length=3, max_length=40)


@router.post("/referrals/claim")
async def claim_referral(req: ClaimRequest, member: dict = Depends(current_member)):
    if member.get("referred_by") or member.get("first_paid_at"):
        return {"claimed": False}
    referrer = await db.users.find_one({"referral_code": req.code}, {"_id": 0, "user_id": 1, "first_name": 1})
    if not referrer or referrer["user_id"] == member["user_id"]:
        return {"claimed": False}
    await db.users.update_one({"user_id": member["user_id"], "referred_by": None},
                              {"$set": {"referred_by": referrer["user_id"], "referred_at": now()}})
    return {"claimed": True, "referrer": referrer["first_name"]}


class CouponRequest(BaseModel):
    code: str = Field(min_length=2, max_length=40)


@router.post("/billing/coupon")
async def set_coupon(req: CouponRequest, member: dict = Depends(current_member)):
    c = await validate_coupon(req.code, member)
    await db.users.update_one({"user_id": member["user_id"]}, {"$set": {"coupon_code": c["code"]}})
    await apply_discount(member["user_id"])
    return {"code": c["code"]}


@router.delete("/billing/coupon")
async def remove_coupon(member: dict = Depends(current_member)):
    await db.users.update_one({"user_id": member["user_id"]}, {"$set": {"coupon_code": None}})
    await apply_discount(member["user_id"])
    return {"ok": True}


class CheckoutRequest(BaseModel):
    origin_url: str
    coupon_code: Optional[str] = None


@router.post("/billing/checkout")
async def checkout(req: CheckoutRequest, request: Request, member: dict = Depends(current_member)):
    allowed = {request.url.hostname} | {h.split(",")[0].strip().split(":")[0]
                                        for h in [request.headers.get("x-forwarded-host", "")] if h}
    if urlparse(req.origin_url).hostname not in allowed:
        raise HTTPException(400, "Invalid origin_url")
    if member.get("subscription_status") in LIVE_SUBS:
        raise HTTPException(400, "You're already on Pro")
    if req.coupon_code:
        c = await validate_coupon(req.coupon_code, member)
        await db.users.update_one({"user_id": member["user_id"]}, {"$set": {"coupon_code": c["code"]}})
        member["coupon_code"] = c["code"]
    stripe_ready()
    prices = (await run_in_threadpool(stripe.Price.list, lookup_keys=[PRO_LOOKUP], active=True, limit=1,
                                      expand=["data.product"])).data
    if not prices or prices[0].product.metadata.get("emergent_product_id") not in CATALOG_IDS:
        raise HTTPException(503, "Pro plan is not available yet")
    price = prices[0]
    off = (await pricing_for(member))["off_cents"]
    kwargs = dict(
        line_items=[{"price": price.id, "quantity": 1}],
        mode="subscription",
        success_url=f"{req.origin_url}/payment/success?session_id={{CHECKOUT_SESSION_ID}}",
        cancel_url=f"{req.origin_url}/payment/cancel",
        client_reference_id=member["user_id"],
        metadata={"user_id": member["user_id"], "lookup_key": PRO_LOOKUP},
        subscription_data={"metadata": {"user_id": member["user_id"]}},
    )
    if member.get("stripe_customer_id"):
        kwargs["customer"] = member["stripe_customer_id"]
    elif member.get("email"):
        kwargs["customer_email"] = member["email"]
    if off:
        kwargs["discounts"] = [{"coupon": await run_in_threadpool(ensure_stripe_coupon, off)}]
    session = await run_in_threadpool(create_session, kwargs)
    await db.payment_transactions.insert_one({
        "session_id": session.id, "user_id": member["user_id"], "lookup_key": PRO_LOOKUP,
        "amount_cents": BASE_CENTS - off, "currency": price.currency, "discount_cents": off,
        "status": "initiated", "payment_status": "pending", "created_at": now(), "updated_at": now()})
    return {"checkout_url": session.url, "session_id": session.id}


async def _set_cancel(member: dict, flag: bool):
    if not member.get("subscription_id") or member.get("subscription_status") not in LIVE_SUBS:
        raise HTTPException(400, "No active subscription")
    stripe_ready()
    sub = await run_in_threadpool(stripe.Subscription.modify, member["subscription_id"], cancel_at_period_end=flag)
    await db.users.update_one({"user_id": member["user_id"]}, {"$set": {
        "cancel_at_period_end": flag, "current_period_end": period_end(sub.to_dict())}})
    return {"cancel_at_period_end": sub.cancel_at_period_end}


@router.post("/billing/cancel")
async def cancel_sub(member: dict = Depends(current_member)):
    return await _set_cancel(member, True)


@router.post("/billing/resume")
async def resume_sub(member: dict = Depends(current_member)):
    return await _set_cancel(member, False)


# ---------- fulfilment ----------

async def record_first_payment(customer_id: Optional[str], amount_paid: int) -> None:
    if not customer_id or amount_paid <= 0:
        return
    user = await db.users.find_one_and_update(
        {"stripe_customer_id": customer_id, "first_paid_at": None}, {"$set": {"first_paid_at": now()}},
        projection={"_id": 0})
    if user:
        await apply_discount(user.get("referred_by"))


async def mark_paid(s: dict) -> None:
    res = await db.payment_transactions.update_one(
        {"session_id": s["id"], "payment_status": {"$in": OPEN}},
        {"$set": {"status": "completed", "payment_status": "paid", "stripe_customer_id": s.get("customer"),
                  "stripe_subscription_id": s.get("subscription"), "subscription_status": "active",
                  "updated_at": now()}})
    if not res.modified_count:
        return
    tx = await db.payment_transactions.find_one({"session_id": s["id"]}, {"_id": 0})
    await db.users.update_one({"user_id": tx["user_id"]}, {"$set": {
        "stripe_customer_id": s.get("customer"), "subscription_id": s.get("subscription"),
        "subscription_status": "active", "cancel_at_period_end": False,
        "discount_cents": tx.get("discount_cents", 0), "pro_since": now()}})
    if s.get("subscription"):
        try:
            sub = (await run_in_threadpool(stripe.Subscription.retrieve, s["subscription"])).to_dict()
            await db.users.update_one({"user_id": tx["user_id"]}, {"$set": {"current_period_end": period_end(sub)}})
        except stripe.StripeError:
            pass
    invoice = s.get("invoice")
    if isinstance(invoice, str):
        try:
            invoice = (await run_in_threadpool(stripe.Invoice.retrieve, invoice)).to_dict()
        except stripe.StripeError:
            invoice = None
    if invoice:
        await record_first_payment(s.get("customer"), invoice.get("amount_paid") or 0)
    member = await db.users.find_one({"user_id": tx["user_id"]}, {"_id": 0})
    await apply_discount(member.get("referred_by"))
    await apply_discount(tx["user_id"])


@router.get("/payments/status/{session_id}")
async def payment_status(session_id: str):
    record = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
    if not record:
        raise HTTPException(404, "Payment not found")
    if record["payment_status"] in OPEN:
        stripe_ready()
        try:
            s = await run_in_threadpool(stripe.checkout.Session.retrieve, session_id)
            if s.payment_status in PAID:
                await mark_paid(s.to_dict())
                record = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
        except stripe.StripeError:
            pass
    return {k: record[k] for k in ("session_id", "status", "payment_status")}


@router.post("/stripe/webhook")
async def stripe_webhook(request: Request):
    stripe_ready()
    payload, secret = await request.body(), os.environ.get("STRIPE_WEBHOOK_SECRET")
    try:
        if secret:
            event = stripe.Webhook.construct_event(payload, request.headers.get("stripe-signature", ""), secret)
        else:
            event = await run_in_threadpool(stripe.Event.retrieve, json.loads(payload)["id"])
    except (ValueError, KeyError, TypeError, stripe.SignatureVerificationError, stripe.InvalidRequestError):
        raise HTTPException(400, "Invalid event")
    event = event.to_dict()
    obj, t = event["data"]["object"], event["type"]
    if t in ("checkout.session.completed", "checkout.session.async_payment_succeeded"):
        if obj.get("payment_status") in PAID:
            await mark_paid(obj)
    elif t in ("checkout.session.async_payment_failed", "checkout.session.expired"):
        state = "failed" if t.endswith("failed") else "expired"
        await db.payment_transactions.update_one(
            {"session_id": obj["id"], "payment_status": {"$ne": "paid"}},
            {"$set": {"status": state, "payment_status": state, "updated_at": now()}})
    elif t in ("invoice.paid", "invoice.payment_succeeded"):
        await record_first_payment(obj.get("customer"), obj.get("amount_paid") or 0)
    elif t == "invoice.upcoming":
        user = await db.users.find_one({"stripe_customer_id": obj.get("customer")}, {"_id": 0, "user_id": 1})
        if user:
            await db.users.update_one({"user_id": user["user_id"]}, {"$set": {"discount_cents": -1}})
            await apply_discount(user["user_id"])
    elif t in ("customer.subscription.updated", "customer.subscription.deleted"):
        await db.payment_transactions.update_many(
            {"stripe_subscription_id": obj["id"]}, {"$set": {"subscription_status": obj["status"], "updated_at": now()}})
        user = await db.users.find_one_and_update(
            {"subscription_id": obj["id"]},
            {"$set": {"subscription_status": obj["status"], "cancel_at_period_end": bool(obj.get("cancel_at_period_end")),
                      "current_period_end": period_end(obj), "updated_at": now()}},
            projection={"_id": 0})
        if user:
            await apply_discount(user.get("referred_by"))
    elif t == "charge.refunded":
        state = "refunded" if obj.get("refunded") else "partially_refunded"
        await db.payment_transactions.update_one(
            {"$or": [{"stripe_payment_intent_id": obj.get("payment_intent")},
                     {"stripe_customer_id": obj.get("customer"), "payment_status": "paid"}]},
            {"$set": {"status": state, "payment_status": state, "updated_at": now()}})
    return {"received": True}


# ---------- owner coupons ----------

class NewCoupon(BaseModel):
    code: str = Field(min_length=2, max_length=30)
    kind: Literal["amount", "percent"]
    value: float = Field(gt=0)
    max_uses: Optional[int] = Field(None, ge=1)
    ends_at: Optional[str] = None


class CouponToggle(BaseModel):
    active: bool


def _coupon_out(c: dict, uses: int) -> dict:
    return {**{k: c.get(k) for k in ("code", "kind", "value", "max_uses", "ends_at", "active")},
            "created_at": c["created_at"].isoformat() if c.get("created_at") else None, "uses": uses}


@router.get("/admin/coupons")
async def list_coupons(_: dict = Depends(require_owner)):
    coupons = await db.coupons.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return [_coupon_out(c, await coupon_uses(c["code"])) for c in coupons]


@router.post("/admin/coupons")
async def create_coupon(req: NewCoupon, _: dict = Depends(require_owner)):
    code = req.code.strip().upper()
    if not re.fullmatch(r"[A-Z0-9_-]+", code):
        raise HTTPException(400, "Use letters, numbers, - or _ only")
    if req.kind == "percent" and req.value > 100:
        raise HTTPException(400, "Percent off can be at most 100")
    value = round(req.value) if req.kind == "percent" else round(req.value * 100)
    if req.kind == "amount" and value > BASE_CENTS:
        value = BASE_CENTS
    if req.ends_at and not re.fullmatch(r"\d{4}-\d{2}-\d{2}", req.ends_at):
        raise HTTPException(400, "End date must be YYYY-MM-DD")
    doc = {"code": code, "kind": req.kind, "value": value, "max_uses": req.max_uses,
           "ends_at": req.ends_at or None, "active": True, "created_at": now()}
    try:
        await db.coupons.insert_one(doc)
    except DuplicateKeyError:
        raise HTTPException(400, "That code already exists")
    return _coupon_out(doc, 0)


@router.patch("/admin/coupons/{code}")
async def toggle_coupon(code: str, req: CouponToggle, _: dict = Depends(require_owner)):
    c = await db.coupons.find_one_and_update({"code": code.upper()}, {"$set": {"active": req.active}},
                                             projection={"_id": 0}, return_document=ReturnDocument.AFTER)
    if not c:
        raise HTTPException(404, "Not found")
    async for u in db.users.find({"coupon_code": c["code"]}, {"_id": 0, "user_id": 1}):
        await apply_discount(u["user_id"])
    return _coupon_out(c, await coupon_uses(c["code"]))
