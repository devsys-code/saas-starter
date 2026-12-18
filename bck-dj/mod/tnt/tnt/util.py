from django.db import transaction

from mod.fin.cur.models import Currency
from mod.fin.cur.util import validate_active_currency
from mod.tnt.tnt.models import Tenant
from mod.usr.per.serializers import PersonSerializer
from mod.usr.usr.serializers import UserSerializer
from mod.uth.uth.views import build_tenant_user_payload

DEFAULT_COUNTRY_CURRENCIES = {
  'ES': ('EUR', 'EUR'),
  'VE': ('USD', 'VES'),
  'US': ('USD', 'USD'),
}

DEFAULT_CURRENCY_META = {
  'USD': ('Dólar estadounidense', '$', True, True),
  'EUR': ('Euro', '€', False, True),
  'VES': ('Bolívar venezolano', 'Bs.', False, False),
}


def get_or_create_default_currency(code: str) -> Currency:
  cur = Currency.objects.filter(code=code, is_active=True).first()
  if cur is not None:
    return cur
  name, symbol, is_base, allows_sub = DEFAULT_CURRENCY_META.get(code, (code, code, False, True))
  return Currency.objects.create(
    code=code,
    name=name,
    symbol=symbol,
    decimals=2,
    is_base=is_base,
    allows_subscription=allows_sub,
  )


def create_tenant_with_owner(validated_data: dict) -> Tenant:
  email = validated_data.pop('email', None)
  password = validated_data.pop('password', None)
  first_name = validated_data.pop('first_name', None)
  last_name = validated_data.pop('last_name', None)
  phone = validated_data.pop('phone', None)

  country_code = (validated_data.get('country_code') or 'US').strip().upper()
  validated_data['country_code'] = country_code
  ref_code, local_code = DEFAULT_COUNTRY_CURRENCIES.get(country_code, DEFAULT_COUNTRY_CURRENCIES['US'])

  if validated_data.get('reference_currency') is None:
    validated_data['reference_currency'] = get_or_create_default_currency(ref_code)
  else:
    validate_active_currency(validated_data['reference_currency'], 'reference_currency_id')

  if validated_data.get('currency') is None:
    validated_data['currency'] = get_or_create_default_currency(local_code)
  else:
    validate_active_currency(validated_data['currency'], 'currency_id')

  with transaction.atomic():
    tenant = Tenant.objects.create(**validated_data)
    if email and password and first_name and last_name:
      user_serializer = UserSerializer.as_create()(data={
        'tenant_id': str(tenant.id),
        'email': email,
        'password': password,
        'role': 'admin',
      })
      user_serializer.is_valid(raise_exception=True)
      user = user_serializer.save()

      person_serializer = PersonSerializer.as_record()(data={
        'user_id': str(user.id),
        'first_name': first_name.strip(),
        'last_name': last_name.strip(),
        'phone': phone or None,
      })
      person_serializer.is_valid(raise_exception=True)
      person = person_serializer.save()
      tenant._extra_response = build_tenant_user_payload(tenant, user, person)
  return tenant
