# Share an idea: POST /api/ideas validation, rate limit (no real sends) and ONE real signed-in send
import uuid
from datetime import datetime, timezone

import requests

from conftest import BASE_URL

URL = f"{BASE_URL}/api/ideas"


def _post(body, headers=None):
    return requests.post(URL, json=body, headers=headers or {}, timeout=40)


# Validation (none of these reach the email sender)
class TestIdeaValidation:
    def test_missing_idea_422(self):
        assert _post({"mode": "jw"}).status_code == 422

    def test_empty_idea_422(self):
        assert _post({"idea": "", "mode": "jw"}).status_code == 422

    def test_whitespace_idea_400(self):
        r = _post({"idea": "   ", "mode": "jw"})
        assert r.status_code == 400

    def test_too_long_422(self):
        assert _post({"idea": "x" * 2001, "mode": "secular"}).status_code == 422

    def test_bad_mode_422(self):
        assert _post({"idea": "TEST_x", "mode": "pirate"}).status_code == 422

    def test_missing_mode_422(self):
        assert _post({"idea": "TEST_x"}).status_code == 422

    def test_bad_email_400(self):
        r = _post({"idea": "TEST_x", "mode": "jw", "email": "not-an-email"})
        assert r.status_code == 400
        assert "email" in r.json()["detail"].lower()

    def test_name_too_long_422(self):
        assert _post({"idea": "TEST_x", "mode": "jw", "name": "n" * 81}).status_code == 422


# Rate limit using a pre-seeded custom IP key; no email is sent
class TestIdeaRateLimit:
    def test_fourth_within_window_429(self, db):
        # Global cap: 30 recent sends from any keys blocks the next one, even with a spoofed X-Forwarded-For
        key = f"ip:test-{uuid.uuid4().hex}"
        now = datetime.now(timezone.utc)
        ids = db.idea_sends.insert_many([{"key": key, "at": now} for _ in range(30)]).inserted_ids
        try:
            r = _post({"idea": "TEST_rate", "mode": "jw"}, {"X-Forwarded-For": "203.0.113.77"})
            assert r.status_code == 429, r.text
            assert "few" in r.json()["detail"].lower()
            assert db.idea_sends.count_documents({"at": {"$gte": now}}) == 30
        finally:
            db.idea_sends.delete_many({"_id": {"$in": ids}})

    def test_signed_in_keyed_by_user(self, db, member_user):
        key = f"user:{member_user['id']}"
        now = datetime.now(timezone.utc)
        ids = db.idea_sends.insert_many([{"key": key, "at": now} for _ in range(3)]).inserted_ids
        try:
            r = member_user["client"].post(URL, json={"idea": "TEST_rate", "mode": "secular"},
                                           headers={"X-Forwarded-For": "203.0.113.250"}, timeout=40)
            assert r.status_code == 429, r.text
        finally:
            db.idea_sends.delete_many({"_id": {"$in": ids}})


# ONE real send (goes to the owner inbox). Extra to/subject/html fields must be ignored.
class TestIdeaRealSend:
    def test_signed_in_send_ok(self, db, member_user):
        key = f"user:{member_user['id']}"
        before = db.idea_sends.count_documents({"key": key})
        r = member_user["client"].post(URL, json={
            "idea": "TEST_ automated test idea from testing agent (iteration 4) — please ignore.",
            "name": "TEST_Agent", "email": "delivered@resend.dev", "mode": "jw",
            "to": ["attacker@example.com"], "subject": "HACK", "html": "<form><input></form>",
        }, timeout=40)
        assert r.status_code == 200, r.text
        assert r.json() == {"status": "sent"}
        assert db.idea_sends.count_documents({"key": key}) == before + 1
