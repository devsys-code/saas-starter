import uuid
from datetime import UTC, datetime, time

from django.utils.dateparse import parse_date, parse_datetime
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework.exceptions import ValidationError
from rest_framework.generics import GenericAPIView
from rest_framework.response import Response

from mod.fin.fxr.filters import ExchangeRateFilter
from mod.fin.fxr.models import ExchangeRate
from mod.fin.fxr.serializers import ExchangeRateSerializer
from mod.fin.fxr.services import resolve_latest_exchange_rate
from utl.views import (
    BaseCreateView,
    BaseDeleteView,
    BaseDetailView,
    BaseListView,
    BaseRestoreView,
    BaseUpdateView,
    CrudMixin,
)


def _parse_uuid(value: str | None, name: str) -> str:
    if not value:
        raise ValidationError(f"{name} query parameter is required")
    try:
        return str(uuid.UUID(value))
    except ValueError as exc:
        raise ValidationError(f"{name} must be a valid UUID") from exc


def _parse_at(value: str | None):
    if not value:
        return None
    dt = parse_datetime(value)
    if dt is not None:
        return dt
    d = parse_date(value)
    if d is not None:
        return datetime.combine(d, time.max, tzinfo=UTC)
    raise ValidationError("at must be a valid ISO date or datetime")


class _ExchangeRateConfig:
    queryset = ExchangeRate.objects.all()
    serializer_class = ExchangeRateSerializer
    filterset_class = ExchangeRateFilter
    entity_name = "ExchangeRate"
    policies = {
        "list": "read",
        "retrieve": "read",
        "latest": "read",
        "create": "tenantOnly",
        "update": "tenantOnly",
        "destroy": "tenantOnly",
        "restore": "tenantOnly",
    }
    order_fields = (
        "id",
        "from_currency_id",
        "to_currency_id",
        "rate",
        "effective_at",
        "source",
        "is_active",
        "created_at",
        "updated_at",
        "deleted_at",
    )
    string_fields = ("source",)
    id_fields = ("from_currency_id", "to_currency_id")
    number_fields = ("rate",)
    date_fields = ("effective_at",)
    tenant_field = None


class ExchangeRateListView(_ExchangeRateConfig, BaseListView):
    pass


class ExchangeRateDetailView(_ExchangeRateConfig, BaseDetailView):
    pass


class ExchangeRateCreateView(_ExchangeRateConfig, BaseCreateView):
    pass


class ExchangeRateUpdateView(_ExchangeRateConfig, BaseUpdateView):
    pass


class ExchangeRateDeleteView(_ExchangeRateConfig, BaseDeleteView):
    pass


class ExchangeRateRestoreView(_ExchangeRateConfig, BaseRestoreView):
    pass


class ExchangeRateLatestView(_ExchangeRateConfig, CrudMixin, GenericAPIView):
    """DRF GenericAPIView resolving the latest exchange rate for a currency pair."""

    action = "latest"

    @extend_schema(
        operation_id="exchange_rate_latest",
        tags=["exchange-rate"],
        parameters=[
            OpenApiParameter("from", str, required=True),
            OpenApiParameter("to", str, required=True),
            OpenApiParameter("at", str, required=False),
        ],
        responses=ExchangeRateSerializer,
    )
    def get(self, request):
        from_id = _parse_uuid(request.query_params.get("from"), "from")
        to_id = _parse_uuid(request.query_params.get("to"), "to")
        at = _parse_at(request.query_params.get("at"))
        result = resolve_latest_exchange_rate(from_id, to_id, at)
        if isinstance(result, dict):
            return Response(result)
        return Response(self.get_serializer(result).data)
