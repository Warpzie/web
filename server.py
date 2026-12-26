import hashlib
import http.server
import json
import secrets
import sqlite3
from pathlib import Path
from http.cookies import SimpleCookie
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent
DB_PATH = ROOT / "portfolio.db"


def db():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def init_db():
    with db() as connection:
        connection.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                password_salt TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'user',
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
            CREATE TABLE IF NOT EXISTS commissions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                title TEXT NOT NULL,
                project_type TEXT NOT NULL DEFAULT '',
                deadline TEXT NOT NULL DEFAULT '',
                budget TEXT NOT NULL DEFAULT '',
                requirements TEXT NOT NULL DEFAULT '',
                notes TEXT NOT NULL DEFAULT '',
                status TEXT NOT NULL DEFAULT 'NEW',
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
            """
        )
        columns = {row["name"] for row in connection.execute("PRAGMA table_info(users)").fetchall()}
        if "role" not in columns:
            connection.execute("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'user'")


def hash_password(password, salt):
    return hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt.encode("utf-8"), 120000
    ).hex()


def current_user(handler):
    cookie = SimpleCookie()
    cookie.load(handler.headers.get("Cookie", ""))
    token = cookie.get("session")
    if not token:
        return None

    with db() as connection:
        row = connection.execute(
            """
            SELECT users.id, users.name, users.email, users.role
            FROM sessions
            JOIN users ON users.id = sessions.user_id
            WHERE sessions.token = ?
            """,
            (token.value,),
        ).fetchone()
    return dict(row) if row else None


class PortfolioHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_json(self, status, payload, extra_headers=None):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        if extra_headers:
            for key, value in extra_headers.items():
                self.send_header(key, value)
        self.end_headers()
        self.wfile.write(body)

    def read_json(self):
        length = int(self.headers.get("Content-Length", "0"))
        if not length:
            return {}
        return json.loads(self.rfile.read(length).decode("utf-8"))

    def set_session(self, user_id):
        token = secrets.token_urlsafe(32)
        with db() as connection:
            connection.execute(
                "INSERT INTO sessions (token, user_id) VALUES (?, ?)",
                (token, user_id),
            )
        return token

    def do_POST(self):
        path = urlparse(self.path).path

        if path == "/api/signup":
            data = self.read_json()
            name = str(data.get("name", "")).strip()
            email = str(data.get("email", "")).strip().lower()
            password = str(data.get("password", ""))
            if not name or not email or len(password) < 8:
                self.send_json(400, {"error": "Name, email and a password of at least 8 characters are required."})
                return
            salt = secrets.token_hex(16)
            password_hash = hash_password(password, salt)
            try:
                with db() as connection:
                    first_user = connection.execute("SELECT COUNT(*) AS count FROM users").fetchone()["count"] == 0
                    role = "admin" if first_user else "user"
                    cursor = connection.execute(
                        "INSERT INTO users (name, email, password_hash, password_salt, role) VALUES (?, ?, ?, ?, ?)",
                        (name, email, password_hash, salt, role),
                    )
                    user_id = cursor.lastrowid
            except sqlite3.IntegrityError:
                self.send_json(409, {"error": "An account with that email already exists."})
                return
            token = self.set_session(user_id)
            self.send_json(
                201,
                {"user": {"id": user_id, "name": name, "email": email, "role": role}},
                {"Set-Cookie": f"session={token}; HttpOnly; Path=/; SameSite=Lax"},
            )
            return

        if path == "/api/login":
            data = self.read_json()
            email = str(data.get("email", "")).strip().lower()
            password = str(data.get("password", ""))
            with db() as connection:
                row = connection.execute(
                    "SELECT id, name, email, password_hash, password_salt, role FROM users WHERE email = ?",
                    (email,),
                ).fetchone()
            if not row or hash_password(password, row["password_salt"]) != row["password_hash"]:
                self.send_json(401, {"error": "Invalid email or password."})
                return
            token = self.set_session(row["id"])
            self.send_json(
                200,
                {"user": {"id": row["id"], "name": row["name"], "email": row["email"], "role": row["role"]}},
                {"Set-Cookie": f"session={token}; HttpOnly; Path=/; SameSite=Lax"},
            )
            return

        if path == "/api/logout":
            cookie = SimpleCookie()
            cookie.load(self.headers.get("Cookie", ""))
            token = cookie.get("session")
            if token:
                with db() as connection:
                    connection.execute("DELETE FROM sessions WHERE token = ?", (token.value,))
            self.send_json(
                200,
                {"ok": True},
                {"Set-Cookie": "session=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax"},
            )
            return

        if path == "/api/commissions":
            user = current_user(self)
            if not user:
                self.send_json(401, {"error": "Authentication required."})
                return
            data = self.read_json()
            title = str(data.get("title", "")).strip()
            if not title:
                self.send_json(400, {"error": "Project name is required."})
                return
            with db() as connection:
                cursor = connection.execute(
                    """
                    INSERT INTO commissions (user_id, title, project_type, deadline, budget, requirements, notes)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        user["id"],
                        title,
                        str(data.get("project_type", "")),
                        str(data.get("deadline", "")),
                        str(data.get("budget", "")),
                        str(data.get("requirements", "")),
                        str(data.get("notes", "")),
                    ),
                )
                commission_id = cursor.lastrowid
            self.send_json(201, {"id": commission_id, "title": title})
            return

        self.send_json(404, {"error": "Not found."})

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/api/me":
            user = current_user(self)
            self.send_json(200, {"user": user})
            return
        if path == "/api/admin/data":
            user = current_user(self)
            if not user or user.get("role") != "admin":
                self.send_json(403, {"error": "Administrator access required."})
                return
            with db() as connection:
                users = connection.execute(
                    "SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC"
                ).fetchall()
                commissions = connection.execute(
                    """
                    SELECT commissions.id, commissions.title, commissions.project_type,
                           commissions.deadline, commissions.budget, commissions.requirements,
                           commissions.notes, commissions.status, commissions.created_at,
                           users.name AS user_name, users.email AS user_email
                    FROM commissions
                    JOIN users ON users.id = commissions.user_id
                    ORDER BY commissions.created_at DESC
                    """
                ).fetchall()
            self.send_json(
                200,
                {"users": [dict(row) for row in users], "commissions": [dict(row) for row in commissions]},
            )
            return
        if path == "/api/commissions":
            user = current_user(self)
            if not user:
                self.send_json(401, {"error": "Authentication required."})
                return
            with db() as connection:
                rows = connection.execute(
                    """
                    SELECT id, title, project_type, deadline, budget, requirements, notes, status, created_at
                    FROM commissions
                    WHERE user_id = ?
                    ORDER BY created_at DESC
                    """,
                    (user["id"],),
                ).fetchall()
            self.send_json(200, {"commissions": [dict(row) for row in rows]})
            return
        super().do_GET()


if __name__ == "__main__":
    init_db()
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 4173), PortfolioHandler)
    print("Portfolio server running at http://127.0.0.1:4173")
    server.serve_forever()
