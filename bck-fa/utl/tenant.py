from contextvars import ContextVar
from dataclasses import dataclass
from typing import Any
import uuid

from fastapi import Depends, Header, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.orm import Session

from cnf.db import get_db
from utl.security import verify_jwt


@dataclass(frozen=True)
class TenantContext:
  user_id: uuid.UUID
  tenant_id: uuid.UUID
  email: str
  role: str
  requested_tenant_id: uuid.UUID | None = None


_tenant_ctx: ContextVar[TenantContext | None] = ContextVar('fa_tenant_ctx', default=None)
_bearer = HTTPBearer(auto_error=False)


def get_tenant_context() -> TenantContext | None:
  return _tenant_ctx.get()


def reset_tenant_context() -> None:
  _tenant_ctx.set(None)


def resolve_tenant_scope(ctx: TenantContext | None) -> uuid.UUID | None:
  if ctx is None:
    return None
  if ctx.role == 'tenant':
    return ctx.requested_tenant_id
  if ctx.requested_tenant_id and ctx.requested_tenant_id != ctx.tenant_id:
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Cross-tenant access denied')
  return ctx.tenant_id


def has_deleted_at_filter(query_params: Any) -> bool:
  if query_params is None:
    return False
  return any(
    (key == 'deleted_at' or key.startswith('deleted_at__')) and bool(str(val).strip())
    for key, val in query_params.items()
  )


def enforce_active_access(ctx: TenantContext | None, is_active: Any, query_params: Any = None) -> None:
  if ctx is None:
    return
  if ctx.role in ('member', 'viewer'):
    if is_active is False or str(is_active).strip().lower() in {'false', '0', 'no'} or has_deleted_at_filter(query_params):
      raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Access to deleted records is restricted')


async def get_current_tenant(
  request: Request,
  credentials: HTTPAuthorizationCredentials | None = Depends(_bearer),
  db: Session = Depends(get_db),
  x_tenant_id: str | None = Header(default=None, alias='X-Tenant-ID'),
) -> TenantContext:
  if credentials is None or credentials.scheme.lower() != 'bearer':
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Missing or invalid Authorization header')

  claims = verify_jwt(credentials.credentials.strip())
  if not claims:
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Invalid or expired token')

  requested_tenant_id: uuid.UUID | None = None
  if x_tenant_id is not None:
    try:
      requested_tenant_id = uuid.UUID(x_tenant_id.strip())
    except ValueError as exc:
      raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Invalid X-Tenant-ID header') from exc

  from mod.tnt.tnt.models import Tenant
  from mod.usr.usr.models import User

  stmt = (
    select(User, Tenant)
    .join(Tenant, User.tenant_id == Tenant.id)
    .where(
      User.id == uuid.UUID(claims['sub']),
      User.is_active == True,  # noqa: E712
      User.deleted_at.is_(None),
      Tenant.is_active == True,  # noqa: E712
      Tenant.deleted_at.is_(None),
    )
  )
  row = db.execute(stmt).first()
  if row is None:
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='User or tenant is inactive')

  user, _tenant = row
  if user.role != 'tenant' and requested_tenant_id and requested_tenant_id != user.tenant_id:
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Cross-tenant access denied')

  ctx = TenantContext(
    user_id=user.id,
    tenant_id=user.tenant_id,
    email=user.email,
    role=user.role,
    requested_tenant_id=requested_tenant_id,
  )
  _tenant_ctx.set(ctx)
  raw_is_active = request.query_params.get('is_active')
  enforce_active_access(ctx, raw_is_active, request.query_params)
  return ctx


def require_roles(*roles: str):
  async def _dep(ctx: TenantContext = Depends(get_current_tenant)) -> TenantContext:
    if roles and ctx.role not in roles:
      raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Insufficient role permissions')
    return ctx

  return _dep
