from django.urls import path
from drf_spectacular.utils import extend_schema, extend_schema_view


def crud_paths(
    prefix: str,
    *,
    list_view,
    detail_view,
    create_view,
    update_view,
    delete_view,
    restore_view,
):
    """Register the 6 standard CRUD URL routes for explicit DRF Generic APIViews."""
    op = prefix.replace("-", "_")

    def _route(route_path: str, view_cls, http_method: str, name: str, **schema_kwargs):
        cls = extend_schema_view(
            **{http_method: extend_schema(operation_id=f"{op}_{name}", tags=[prefix], **schema_kwargs)}
        )(view_cls)
        return path(route_path, cls.as_view(), name=f"{prefix}-{name}")

    return [
        _route(prefix, list_view, "get", "list"),
        _route(f"{prefix}/detail/<str:id>", detail_view, "get", "detail"),
        _route(f"{prefix}/create", create_view, "post", "create"),
        _route(f"{prefix}/update/<str:id>", update_view, "patch", "update"),
        _route(f"{prefix}/delete/<str:id>", delete_view, "delete", "delete", responses={204: None}),
        _route(f"{prefix}/restore/<str:id>", restore_view, "patch", "restore", request=None),
    ]
