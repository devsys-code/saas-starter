from typing import Any
import uuid

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from mod.fin.cur.models import Currency
from mod.fin.cur.util import validate_active_currency
from mod.tnt.tnt.dto import TenantOut, TenantRegister
from mod.tnt.tnt.models import Tenant
from mod.usr.per.util import create_person_record
from mod.usr.usr.dto import UserCreate, UserRole
from mod.usr.usr.util import create_user_record
from mod.uth.uth.router import build_tenant_user_payload

DEFAULT_COUNTRY_CURRENCIES: dict[str, tuple[str, str]] = {
  'ES': ('EUR', 'EUR'),
  'VE': ('USD', 'VES'),
  'US': ('USD', 'USD'),
}

DEFAULT_CURRENCY_META: dict[str, tuple[str, str, bool, bool]] = {
  'USD': ('Dólar estadounidense', '$', True, True),
  'EUR': ('Euro', '€', False, True),
  'VES': ('Bolívar venezolano', 'Bs.', False, False),
}


def _get_or_create_default_currency(db: Session, code: str) -> uuid.UUID:
  cur = db.scalar(select(Currency).where(Currency.code == code, Currency.is_active == True))  # noqa: E712
  if cur is not None:
    return cur.id
  name, symbol, is_base, allows_sub = DEFAULT_CURRENCY_META.get(code, (code, code, False, True))
  cur = Currency(code=code, name=name, symbol=symbol, decimals=2, is_base=is_base, allows_subscription=allows_sub)
  db.add(cur)
  db.flush()
  return cur.id


def create_tenant_with_owner(db: Session, dto: TenantRegister) -> dict[str, Any]:
  if db.scalar(select(Tenant).where(Tenant.slug == dto.slug)) is not None:
    raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail='Tenant slug already exists')

  country_code = (dto.country_code or 'US').upper()
  ref_code, local_code = DEFAULT_COUNTRY_CURRENCIES.get(country_code, DEFAULT_COUNTRY_CURRENCIES['US'])
  ref_cur_id = (
    validate_active_currency(db, dto.reference_currency_id, 'reference_currency_id').id
    if dto.reference_currency_id is not None
    else _get_or_create_default_currency(db, ref_code)
  )
  local_cur_id = (
    validate_active_currency(db, dto.currency_id, 'currency_id').id
    if dto.currency_id is not None
    else _get_or_create_default_currency(db, local_code)
  )

  tenant = Tenant(
    name=dto.name,
    slug=dto.slug,
    country_code=country_code,
    reference_currency_id=ref_cur_id,
    currency_id=local_cur_id,
  )
  db.add(tenant)
  db.flush()

  user = create_user_record(
    db,
    UserCreate(email=dto.email, password=dto.password, role=UserRole.ADMIN),
    tenant_id=tenant.id,
    flush_only=True,
  )
  person = create_person_record(
    db,
    user_id=user.id,
    first_name=dto.first_name,
    last_name=dto.last_name,
    phone=dto.phone,
    flush_only=True,
  )
  db.commit()
  db.refresh(tenant)
  db.refresh(user)
  db.refresh(person)
  out = TenantOut.model_validate(tenant).model_dump()
  return {**out, **build_tenant_user_payload(tenant, user, person)}
