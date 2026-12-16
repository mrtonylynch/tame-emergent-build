import os
import re
import uuid
from datetime import datetime, timedelta, timezone
from html import escape
from typing import Literal, Optional

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field

try:
    from backend.billing import db
    from backend.clerk_auth import verify_session_token
    from backend.emailer import EMAIL_FROM_NAME, send_email
except ModuleNotFoundError:
    from billing import db
    from clerk_auth import verify_session_token
    from emailer import EMAIL_FROM_NAME, send_email

router = APIRouter(prefix="/api")
OWNER_INBOX = os.environ["IDEAS_INBOX"]
LIMIT, GLOBAL_LIMIT, WINDOW = 3, 30, timedelta(minutes=10)
TRUSTED_PROXIES = 2


async def on_startup():
    await db.idea_sends.create_index("at", expireAfterSeconds=3600)
    await db.idea_sends.create_index([("key", 1), ("at", 1)])
EMAIL_RE = re.compile(r"^[^@\s<>\"']+@[^@\s<>\"']+\.[a-z]{2,}$", re.I)
MODES = {"jw": "Jehovah's Witnesses", "bible": "Bible", "jw_tips": "JW practical tips", "secular": "Secular"}


class IdeaRequest(BaseModel):
    idea: str = Field(min_length=1, max_length=2000)
    name: Optional[str] = Field(None, max_length=80)
    email: Optional[str] = Field(None, max_length=200)
    mode: Literal["jw", "bible", "jw_tips", "secular"]


def _sender_key(request: Request) -> str:
    auth = request.headers.get("authorization", "")
    if auth.lower().startswith("bearer "):
        try:
            return "user:" + verify_session_token(auth[7:])["sub"]
        except HTTPException:
            pass
    # Ingress chain appends: <client>, <edge proxy>, <load balancer>; anything before is client-supplied.
    hops = [h.strip() for h in request.headers.get("x-forwarded-for", "").split(",") if h.strip()]
    ip = hops[-TRUSTED_PROXIES - 1] if len(hops) > TRUSTED_PROXIES else (request.client.host if request.client else "")
    return "ip:" + ip


def _row(label: str, value: str) -> str:
    return (f'<tr><td style="padding:4px 12px 4px 0;color:#6b7280;font-size:13px;vertical-align:top">{label}</td>'
            f'<td style="padding:4px 0;font-size:13px;color:#1f2937">{value}</td></tr>')


@router.post("/ideas")
async def share_idea(req: IdeaRequest, request: Request):
    idea = req.idea.strip()
    if not idea:
        raise HTTPException(400, "Please write your idea first")
    email = (req.email or "").strip()
    if email and not EMAIL_RE.match(email):
        raise HTTPException(400, "That email address doesn't look right")
    key, now = _sender_key(request), datetime.now(timezone.utc)
    recent = await db.idea_sends.count_documents({"key": key, "at": {"$gte": now - WINDOW}})
    total = await db.idea_sends.count_documents({"at": {"$gte": now - WINDOW}})
    if recent >= LIMIT or total >= GLOBAL_LIMIT:
        raise HTTPException(429, "You've shared a few ideas already — please try again in a few minutes")
    await db.idea_sends.insert_one({"key": key, "at": now})

    name = (req.name or "").strip()
    reply = (f'<a href="mailto:{escape(email, quote=True)}" style="color:#4f6b4c">{escape(email)}</a>' if email else "Not given")
    html = (
        '<table role="presentation" width="100%" style="background:#f7f5f0"><tr><td style="padding:24px">'
        '<table role="presentation" width="100%" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e5e1d8;border-radius:12px">'
        '<tr><td style="padding:24px;font-family:Arial,sans-serif">'
        f'<p style="margin:0 0 4px;font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#5f7a5c">New idea for {escape(EMAIL_FROM_NAME)}</p>'
        f'<p style="margin:12px 0 16px;font-size:15px;line-height:1.6;color:#1f2937;white-space:pre-wrap">{escape(idea)}</p>'
        '<table role="presentation">'
        + _row("Name", escape(name) if name else "Not given")
        + _row("Email", reply)
        + _row("Mode", escape(MODES[req.mode]))
        + _row("Date", escape(now.strftime("%B %d, %Y %H:%M UTC")))
        + '</table>'
        f'<p style="margin:20px 0 0;font-size:12px;color:#9ca3af">Sent from the Share an idea window in {escape(EMAIL_FROM_NAME)}. '
        'To reply, click the sender\'s email above.</p>'
        '</td></tr></table></td></tr></table>'
    )
    subject = f"New {EMAIL_FROM_NAME} idea" + (f" from {name[:40]}" if name else "")
    await send_email(to=[OWNER_INBOX], subject=subject, html=html, idempotency_key=f"idea-{uuid.uuid4()}")
    return {"status": "sent"}
