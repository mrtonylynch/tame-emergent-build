# Auth testing (Emergent-managed Clerk, web)

Clerk bot protection blocks automated sign-up/password sign-in; that is expected. Instead:

Backend: create a test user + session token with the dev secret key (read from env or /app/backend/.env inside the script; never print it). Always send a User-Agent to api.clerk.com.

```python
import os, json, urllib.request
def _dev_secret(name="CLERK_SECRET_KEY"):
    if os.environ.get(name): return os.environ[name]
    for line in open("/app/backend/.env"):
        if line.startswith(name + "="): return line.split("=", 1)[1].strip().strip('"')
SK = _dev_secret()
def bapi(path, body):
    req = urllib.request.Request("https://api.clerk.com/v1" + path, data=json.dumps(body).encode(), method="POST",
        headers={"Authorization": "Bearer " + SK, "Content-Type": "application/json", "User-Agent": "emergent-test"})
    return json.load(urllib.request.urlopen(req))
user = bapi("/users", {"email_address": ["jane+clerk_test@example.com"], "password": "Test-pass-12345!", "skip_password_checks": True})
session = bapi("/sessions", {"user_id": user["id"]})
token = bapi(f"/sessions/{session['id']}/tokens", {"expires_in_seconds": 600})["jwt"]
```

UI: create a sign-in ticket `bapi("/sign_in_tokens", {"user_id": user["id"], "expires_in_seconds": 600})["token"]`, open `<preview_url>/sign-in`, wait for `window.Clerk?.loaded`, then in page JS:
`const si = await window.Clerk.client.signIn.create({strategy: "ticket", ticket}); await window.Clerk.setActive({session: si.createdSessionId});`

`+clerk_test` emails always get verification code 424242.
Roles: owner = role "admin" in db.users (set directly for a test user, with "env": "preview").
