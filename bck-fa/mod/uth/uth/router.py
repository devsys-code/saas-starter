from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select

from mod.tnt.tnt.models import Tenant
from mod.usr.per.models import Person
from mod.usr.usr.models import User
from mod.uth.uth.dto import LoginIn
from utl.decorator import DbSession
from utl.security import DUMMY_PASSWORD_HASH, sign_jwt, verify_password
from utl.tenant import TenantContext, get_current_tenant

router = APIRouter(prefix='/api/auth', tags=['Auth'])


def build_tenant_user_payload(tenant: Tenant, user: User, person: Person | None) -> dict:
  return {
    'tenant': {
      'id': str(tenant.id),
      'name': tenant.name,
      'slug': tenant.slug,
      'is_active': tenant.is_active,
    },
    'user': {
      'id': str(user.id),
      'tenant_id': str(user.tenant_id),
      'email': user.email,
      'role': user.role,
      'is_active': user.is_active,
      'person': {
        'id': str(person.id),
        'first_name': person.first_name,
        'last_name': person.last_name,
        'phone': person.phone,
      } if person else None,
    },
  }


def build_auth_payload(tenant: Tenant, user: User, person: Person | None) -> dict:
  token = sign_jwt({
    'sub': str(user.id),
    'tenant_id': str(tenant.id),
    'email': user.email,
    'role': user.role,
  })
  return {
    'access_token': token,
    'token_type': 'Bearer',
    **build_tenant_user_payload(tenant, user, person),
  }


@router.post('/login/', name='login')
def login(db: DbSession, body: LoginIn):
  email = body.email.lower()
  stmt = (
    select(User, Tenant)
    .join(Tenant, User.tenant_id == Tenant.id)
    .where(
      User.email == email,
      User.is_active == True,  # noqa: E712
      User.deleted_at.is_(None),
      Tenant.is_active == True,  # noqa: E712
      Tenant.deleted_at.is_(None),
    )
  )
  if body.tenant_slug:
    stmt = stmt.where(Tenant.slug == body.tenant_slug.lower())

  rows = db.execute(stmt).all()
  if not rows:
    verify_password(body.password, DUMMY_PASSWORD_HASH)
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Invalid credentials')

  matched = [(user, tenant) for user, tenant in rows if verify_password(body.password, user.password)]
  if len(matched) != 1:
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Invalid credentials')

  user, tenant = matched[0]
  person = db.scalar(select(Person).where(Person.user_id == user.id))
  return build_auth_payload(tenant, user, person)


@router.post('/logout/', name='logout')
def logout(_ctx: TenantContext = Depends(get_current_tenant)):
  return {'ok': True, 'message': 'Logged out'}


@router.get('/me/', name='authMe')
def me(db: DbSession, ctx: TenantContext = Depends(get_current_tenant)):
  user = db.scalar(select(User).where(User.id == ctx.user_id, User.is_active == True))  # noqa: E712
  tenant = db.scalar(select(Tenant).where(Tenant.id == ctx.tenant_id, Tenant.is_active == True))  # noqa: E712
  if not user or not tenant:
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='User or tenant is inactive')
  person = db.scalar(select(Person).where(Person.user_id == user.id))
  return {
    'tenant': {'id': str(tenant.id), 'name': tenant.name, 'slug': tenant.slug, 'is_active': tenant.is_active},
    'user': {
      'id': str(user.id),
      'tenant_id': str(user.tenant_id),
      'email': user.email,
      'role': user.role,
      'is_active': user.is_active,
      'person': {
        'id': str(person.id),
        'first_name': person.first_name,
        'last_name': person.last_name,
        'phone': person.phone,
      } if person else None,
    },
  }
