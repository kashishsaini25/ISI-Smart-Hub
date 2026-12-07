"""
Owner login: password hashing + JWT tokens (entry passes).
"""

import os
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database import get_db  # also loads the .env file
from app.models import AdminUser

JWT_SECRET = os.getenv("JWT_SECRET")
if not JWT_SECRET:
    raise RuntimeError("JWT_SECRET is missing. Add it to backend/.env")

JWT_ALGORITHM = "HS256"
TOKEN_HOURS = 12  # owner stays logged in for 12 hours

bearer_scheme = HTTPBearer(auto_error=False)


def hash_password(password: str) -> str:
    """Scramble a password so the real one is never stored."""
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    """Check a typed password against the stored scrambled one."""
    try:
        return bcrypt.checkpw(password.encode("utf-8"), password_hash.encode("utf-8"))
    except ValueError:
        return False


def create_access_token(user: AdminUser) -> str:
    """Create a signed entry pass that expires after TOKEN_HOURS."""
    payload = {
        "sub": str(user.id),
        "username": user.username,
        "exp": datetime.now(timezone.utc) + timedelta(hours=TOKEN_HOURS),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def _unauthorized(detail: str) -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=detail,
        headers={"WWW-Authenticate": "Bearer"},
    )


def get_current_admin(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> AdminUser:
    """Use on any admin route: allows the request only with a valid entry pass."""
    if credentials is None:
        raise _unauthorized("Please log in")

    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise _unauthorized("Session expired, please log in again")
    except jwt.InvalidTokenError:
        raise _unauthorized("Invalid login, please log in again")

    user = db.get(AdminUser, int(payload["sub"]))
    if user is None or not user.is_active:
        raise _unauthorized("Account not found or disabled")
    return user