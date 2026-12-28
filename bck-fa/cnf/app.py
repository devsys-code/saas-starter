from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from sqlalchemy.exc import DataError, IntegrityError
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from cnf.config import settings
from cnf.db import engine
from mod.uth.uth.router import router as auth_router
from mod.fin.cur.router import router as currency_router
from mod.fin.rat.router import router as exchange_rate_router
from mod.sub.pay.router import router as payment_router
from mod.sub.sub.router import router as subscription_router
from mod.tnt.tnt.router import router as tenant_router
from mod.tsk.tsk.router import router as task_router
from mod.usr.per.router import router as person_router
from mod.usr.usr.router import router as user_router
from utl.rate_limit import RateLimitMiddleware, SlidingWindowRateLimiter
from utl.security import _get_jwt_secret


class _BodyTooLarge(Exception):
  pass


class BodySizeLimitMiddleware:
  """Pure ASGI middleware that enforces max_body_bytes on streaming/chunked and Content-Length requests."""

  def __init__(self, app: ASGIApp, max_body_bytes: int) -> None:
    self.app = app
    self.max_body_bytes = max_body_bytes

  async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
    if scope['type'] != 'http':
      await self.app(scope, receive, send)
      return

    for header_name, header_value in scope.get('headers', []):
      if header_name.lower() == b'content-length':
        try:
          if int(header_value.decode('latin-1')) > self.max_body_bytes:
            response = JSONResponse(
              status_code=status.HTTP_413_CONTENT_TOO_LARGE,
              content={'detail': 'Request body too large'},
            )
            await response(scope, receive, send)
            return
        except ValueError:
          pass
        break

    received_bytes = 0
    body_too_large = False
    response_started = False

    async def limited_receive() -> Message:
      nonlocal received_bytes, body_too_large
      message = await receive()
      if message['type'] == 'http.request':
        received_bytes += len(message.get('body', b''))
        if received_bytes > self.max_body_bytes:
          body_too_large = True
          raise _BodyTooLarge()
      return message

    async def tracking_send(message: Message) -> None:
      nonlocal response_started
      if body_too_large:
        return
      if message['type'] == 'http.response.start':
        response_started = True
      await send(message)

    try:
      await self.app(scope, limited_receive, tracking_send)
    except _BodyTooLarge:
      pass

    if body_too_large and not response_started:
      response = JSONResponse(
        status_code=status.HTTP_413_CONTENT_TOO_LARGE,
        content={'detail': 'Request body too large'},
      )
      await response(scope, receive, send)


@asynccontextmanager
async def lifespan(_app: FastAPI):
  _get_jwt_secret()
  yield
  engine.dispose()


app = FastAPI(
  title=settings.app_name,
  version=settings.app_version,
  docs_url='/api/docs',
  redoc_url='/api/redoc',
  openapi_url='/api/openapi.json',
  lifespan=lifespan,
)

rate_limiter = SlidingWindowRateLimiter(max_requests=10, window_seconds=60)
app.add_middleware(
  RateLimitMiddleware,
  limiter=rate_limiter,
  paths={'/api/auth/login/', '/api/tenant/create/'},
)
app.add_middleware(BodySizeLimitMiddleware, max_body_bytes=settings.max_body_bytes)

local_origins = ['http://localhost:5174', 'http://127.0.0.1:5174']
configured_origins = [origin.strip() for origin in settings.cors_allowed_origins.split(',') if origin.strip()]
allowed_origins = list(dict.fromkeys([*local_origins, *configured_origins]))
app.add_middleware(
  CORSMiddleware,
  allow_origins=allowed_origins,
  allow_methods=['*'],
  allow_headers=['*'],
)


@app.exception_handler(IntegrityError)
def integrity_error_handler(_request: Request, _exc: IntegrityError):
  return JSONResponse(
    status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
    content={'detail': 'Database integrity constraint violated'},
  )


@app.exception_handler(DataError)
def data_error_handler(_request: Request, _exc: DataError):
  return JSONResponse(
    status_code=status.HTTP_400_BAD_REQUEST,
    content={'detail': 'Invalid data for database column'},
  )


class WelcomeResponse(BaseModel):
  message: str


@app.get('/')
def read_root() -> WelcomeResponse:
  return WelcomeResponse(message='¡Bienvenido a la API de FastAPI!')


app.include_router(auth_router)
app.include_router(tenant_router)
app.include_router(user_router)
app.include_router(person_router)
app.include_router(task_router)
app.include_router(currency_router)
app.include_router(exchange_rate_router)
app.include_router(subscription_router)
app.include_router(payment_router)
