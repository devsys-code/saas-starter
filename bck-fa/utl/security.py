import base64
import hashlib
import hmac
import json
import os
import secrets
import time
from typing import Any


def _get_jwt_secret() -> str:
  secret = os.getenv('JWT_SECRET')
  if not secret:
    raise RuntimeError('JWT_SECRET environment variable is required before starting bck-fa')
  return secret


def hash_password(password: str) -> str:
  salt = secrets.token_hex(16)
  derived = hashlib.scrypt(password.encode('utf-8'), salt=salt.encode('utf-8'), n=16384, r=8, p=1, dklen=64)
  return f'scrypt${salt}${derived.hex()}'


def verify_password(password: str, stored: str) -> bool:
  parts = stored.split('$')
  if len(parts) != 3 or parts[0] != 'scrypt':
    return False
  _, salt, hash_hex = parts
  expected = bytes.fromhex(hash_hex)
  actual = hashlib.scrypt(password.encode('utf-8'), salt=salt.encode('utf-8'), n=16384, r=8, p=1, dklen=64)
  return hmac.compare_digest(expected, actual)


DUMMY_PASSWORD_HASH = hash_password('dummy-constant-time-password')


def _b64url_encode(data: bytes) -> str:
  return base64.urlsafe_b64encode(data).rstrip(b'=').decode('ascii')


def _b64url_decode(data: str) -> bytes:
  padding = '=' * ((4 - (len(data) % 4)) % 4)
  return base64.urlsafe_b64decode(data + padding)


def sign_jwt(payload: dict[str, Any], ttl_seconds: int | None = None) -> str:
  ttl = ttl_seconds if ttl_seconds is not None else int(os.getenv('JWT_TTL_SECONDS', '86400'))
  now = int(time.time())
  claims = {**payload, 'iat': now, 'exp': now + ttl}
  header_b64 = _b64url_encode(json.dumps({'alg': 'HS256', 'typ': 'JWT'}, separators=(',', ':')).encode('utf-8'))
  payload_b64 = _b64url_encode(json.dumps(claims, separators=(',', ':')).encode('utf-8'))
  signing_input = f'{header_b64}.{payload_b64}'.encode('ascii')
  sig = hmac.new(_get_jwt_secret().encode('utf-8'), signing_input, hashlib.sha256).digest()
  return f'{header_b64}.{payload_b64}.{_b64url_encode(sig)}'


def verify_jwt(token: str) -> dict[str, Any] | None:
  parts = token.split('.')
  if len(parts) != 3:
    return None
  header_b64, payload_b64, sig_b64 = parts
  signing_input = f'{header_b64}.{payload_b64}'.encode('ascii')
  expected_sig = _b64url_encode(hmac.new(_get_jwt_secret().encode('utf-8'), signing_input, hashlib.sha256).digest())
  if not hmac.compare_digest(sig_b64, expected_sig):
    return None
  try:
    claims = json.loads(_b64url_decode(payload_b64).decode('utf-8'))
    if not isinstance(claims, dict):
      return None
    if not claims.get('sub') or not claims.get('tenant_id') or not claims.get('role'):
      return None
    if not isinstance(claims.get('exp'), int) or claims['exp'] < int(time.time()):
      return None
    return claims
  except Exception:
    return None
