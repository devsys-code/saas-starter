from collections import defaultdict, deque
import threading
import time

from fastapi import status
from fastapi.responses import JSONResponse
from starlette.types import ASGIApp, Receive, Scope, Send


class SlidingWindowRateLimiter:
  """In-memory sliding-window rate limiter keyed by (client_ip, path)."""

  def __init__(self, max_requests: int = 10, window_seconds: int = 60) -> None:
    self.max_requests = max_requests
    self.window_seconds = window_seconds
    self._hits: dict[tuple[str, str], deque[float]] = defaultdict(deque)
    self._lock = threading.Lock()

  def is_allowed(self, key: tuple[str, str]) -> bool:
    now = time.monotonic()
    cutoff = now - self.window_seconds
    with self._lock:
      bucket = self._hits[key]
      while bucket and bucket[0] <= cutoff:
        bucket.popleft()
      if len(bucket) >= self.max_requests:
        return False
      bucket.append(now)
      return True

  def reset(self) -> None:
    with self._lock:
      self._hits.clear()


class RateLimitMiddleware:
  """Pure ASGI middleware enforcing rate limits on configured HTTP paths."""

  def __init__(
    self,
    app: ASGIApp,
    limiter: SlidingWindowRateLimiter,
    paths: set[str] | frozenset[str],
  ) -> None:
    self.app = app
    self.limiter = limiter
    self.paths = frozenset(p.rstrip('/') for p in paths)

  def _extract_client_ip(self, scope: Scope) -> str:
    for header_name, header_value in scope.get('headers', []):
      if header_name.lower() == b'x-forwarded-for':
        forwarded = header_value.decode('latin-1').split(',')[0].strip()
        if forwarded:
          return forwarded
    client = scope.get('client')
    if client and len(client) >= 1 and client[0]:
      return str(client[0])
    return 'unknown'

  async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
    if scope['type'] != 'http':
      await self.app(scope, receive, send)
      return

    normalized_path = scope.get('path', '').rstrip('/')
    if normalized_path in self.paths:
      client_ip = self._extract_client_ip(scope)
      if not self.limiter.is_allowed((client_ip, normalized_path)):
        response = JSONResponse(
          status_code=status.HTTP_429_TOO_MANY_REQUESTS,
          content={'detail': 'Too many requests'},
          headers={'Retry-After': str(self.limiter.window_seconds)},
        )
        await response(scope, receive, send)
        return

    await self.app(scope, receive, send)
