from collections.abc import Sequence
from typing import TypeVar

from django.core.exceptions import ImproperlyConfigured
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import OpenApiParameter, extend_schema, extend_schema_view

T = TypeVar('T', bound=type)


def _build_ordering_description(fields: Sequence[str], default_ordering: str | None = None) -> str:
  description = (
    f'Campos: {", ".join(fields)}; prefijo - para descendente; varios separados por coma.'
  )
  if default_ordering:
    description = f'{description} Por defecto: {default_ordering}'
  return description


def ordering_schema(
  view_cls: T | None = None,
  *,
  fields: Sequence[str] | None = None,
) -> T:
  """Documenta el parámetro de consulta `ordering` en el esquema OpenAPI de una vista de listado.

  Uso:
    @ordering_schema
    class ListTaskView(BaseListView):
      filter_class = TaskFilter

    @ordering_schema(fields=('id', 'created_at'))
    class CustomListView(APIView):
      ...
  """

  def decorator(cls: T) -> T:
    filter_class = getattr(cls, 'filter_class', None)
    resolved_fields = tuple(fields) if fields is not None else tuple(getattr(filter_class, 'ordering_fields', ()))
    if not resolved_fields:
      raise ImproperlyConfigured(
        f"{cls.__name__} requiere 'filter_class.ordering_fields' o 'fields' no vacío para usar @ordering_schema."
      )
    default_ordering = getattr(filter_class, 'default_ordering', None)
    description = _build_ordering_description(resolved_fields, default_ordering)
    return extend_schema_view(
      get=extend_schema(
        parameters=[
          OpenApiParameter(
            name='ordering',
            type=OpenApiTypes.STR,
            location=OpenApiParameter.QUERY,
            required=False,
            description=description,
          ),
        ],
      ),
    )(cls)

  if view_cls is not None:
    return decorator(view_cls)
  return decorator  # type: ignore[return-value]
