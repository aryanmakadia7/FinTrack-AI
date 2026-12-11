
from datetime import datetime, timedelta, timezone

import jwt
from pwdlib import PasswordHash

from backend.app.core.config import settings


# Password hashing configuration
password_hash = PasswordHash.recommended()


# ----------------------------------------
# HASH PASSWORD
# ----------------------------------------

def hash_password(password: str) -> str:
    return password_hash.hash(password)


# ----------------------------------------
# VERIFY PASSWORD
# ----------------------------------------

def verify_password(
    plain_password: str,
    hashed_password: str
) -> bool:

    return password_hash.verify(
        plain_password,
        hashed_password
    )


# ----------------------------------------
# CREATE JWT ACCESS TOKEN
# ----------------------------------------

def create_access_token(user_id: int) -> str:

    expiration = datetime.now(timezone.utc) + timedelta(
        minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )

    payload = {
        "sub": str(user_id),
        "exp": expiration,
        "iat": datetime.now(timezone.utc)
    }

    token = jwt.encode(
        payload,
        settings.SECRET_KEY,
        algorithm="HS256"
    )

    return token
