from django.urls import path
from drf_spectacular.utils import extend_schema, extend_schema_view

from utl.views import (
    BaseCreateView,
    BaseDeleteView,
    BaseDetailView,
    BaseListView,
    BaseRestoreView,
    BaseUpdateView,
)


def crud_paths(prefix: str, base_view):
    """Build the 6 standard CRUD URL routes using DRF Generic APIViews."""
    name = base_view.__name__
    op_prefix = prefix.replace("-", "_")

    def _view(suffix: str, base_cls, http_method: str, operation_id: str, **schema_kwargs):
        cls = type(f"{name}{suffix}", (base_view, base_cls), {})
        decorated = extend_schema_view(
            **{http_method: extend_schema(operation_id=operation_id, tags=[prefix], **schema_kwargs)}
        )(cls)
        return decorated.as_view()

    return [
        path(prefix, _view("ListView", BaseListView, "get", f"{op_prefix}_list"), name=f"{prefix}-list"),
        path(
            f"{prefix}/detail/<str:id>",
            _view("DetailView", BaseDetailView, "get", f"{op_prefix}_detail"),
            name=f"{prefix}-detail",
        ),
        path(
            f"{prefix}/create",
            _view("CreateView", BaseCreateView, "post", f"{op_prefix}_create"),
            name=f"{prefix}-create",
        ),
        path(
            f"{prefix}/update/<str:id>",
            _view("UpdateView", BaseUpdateView, "patch", f"{op_prefix}_update"),
            name=f"{prefix}-update",
        ),
        path(
            f"{prefix}/delete/<str:id>",
            _view("DeleteView", BaseDeleteView, "delete", f"{op_prefix}_delete", responses={204: None}),
            name=f"{prefix}-delete",
        ),
        path(
            f"{prefix}/restore/<str:id>",
            _view("RestoreView", BaseRestoreView, "patch", f"{op_prefix}_restore", request=None),
            name=f"{prefix}-restore",
        ),
    ]
