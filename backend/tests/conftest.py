# Shared fixtures: Clerk dev test users/tokens, Mongo access, base URL
import os, json, urllib.request, urllib.parse
import pytest
import requests
from pymongo import MongoClient


def _env(name, path="/app/backend/.env"):
    if os.environ.get(name):
        return os.environ[name]
    for line in open(path):
        if line.startswith(name + "="):
            return line.split("=", 1)[1].strip().strip('"')
    raise RuntimeError(name + " missing")


def _fe(name):
    return _env(name, "/app/frontend/.env")


BASE_URL = _fe("REACT_APP_BACKEND_URL").rstrip("/")
SK = _env("CLERK_SECRET_KEY")


def bapi(path, body=None, method="POST"):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request("https://api.clerk.com/v1" + path, data=data, method=method,
                                 headers={"Authorization": "Bearer " + SK, "Content-Type": "application/json",
                                          "User-Agent": "emergent-test"})
    return json.load(urllib.request.urlopen(req))


def get_or_create_user(email, first_name=None):
    found = bapi("/users?" + urllib.parse.urlencode({"email_address": email}), method="GET")
    if found:
        return found[0]
    body = {"email_address": [email], "password": "Test-pass-12345!", "skip_password_checks": True}
    if first_name:
        body["first_name"] = first_name
    return bapi("/users", body)


def token_for(user_id):
    s = bapi("/sessions", {"user_id": user_id})
    return bapi(f"/sessions/{s['id']}/tokens", {"expires_in_seconds": 3600})["jwt"]


def client_for(user_id):
    sess = requests.Session()
    sess.headers.update({"Authorization": "Bearer " + token_for(user_id), "Content-Type": "application/json"})
    sess.get(f"{BASE_URL}/api/me")  # ensure db.users row
    return sess


@pytest.fixture(scope="session")
def db():
    return MongoClient(_env("MONGO_URL"))[_env("DB_NAME")]


@pytest.fixture(scope="session")
def admin_user(db):
    u = get_or_create_user("owner.test+clerk_test@example.com", "Owner")
    c = client_for(u["id"])
    db.users.update_one({"user_id": u["id"]}, {"$set": {"role": "admin", "env": "preview"}})
    return {"id": u["id"], "client": c}


@pytest.fixture(scope="session")
def member_user(db):
    u = get_or_create_user("member.test+clerk_test@example.com", "Member")
    c = client_for(u["id"])
    db.users.update_one({"user_id": u["id"]}, {"$set": {"role": "member", "env": "preview"}})
    return {"id": u["id"], "client": c}
