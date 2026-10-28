from datetime import datetime, timedelta
from typing import Optional, Any, Union, Dict
import jwt
import bcrypt
from app.core.config import settings

def hash_password(password: str) -> str:
    """Hash password using direct bcrypt"""
    password_bytes = password.encode("utf-8")
    salt = bcrypt.gensalt(rounds=12)
    hashed = bcrypt.hashpw(password_bytes, salt)
    return hashed.decode("utf-8")

# Alias for compatibility
get_password_hash = hash_password

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify password with bcrypt"""
    try:
        return bcrypt.checkpw(
            plain_password.encode("utf-8"),
            hashed_password.encode("utf-8")
        )
    except Exception:
        return False

def create_access_token(
    data: Optional[Dict[str, Any]] = None,
    subject: Optional[Any] = None,
    role: str = "farmer",
    expires_delta: Optional[timedelta] = None
) -> str:
    """Generate secure JWT token supporting either data dictionary or subject argument"""
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode: Dict[str, Any] = {}
    if data:
        to_encode.update(data)
    if subject is not None:
        to_encode["sub"] = str(subject)
    if "role" not in to_encode:
        to_encode["role"] = role
        
    to_encode["exp"] = expire
    to_encode["iat"] = datetime.utcnow()

    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

def decode_access_token(token: str) -> Optional[dict]:
    """Decode and validate JWT access token"""
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except jwt.PyJWTError:
        return None
