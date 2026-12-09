from django.urls import path


def crud_paths(prefix: str, view):
    """Build the 6 standard CRUD URL routes for a CrudMixin viewset."""
    return [
        path(prefix, view.as_view({"get": "list"}), name=f"{prefix}-list"),
        path(f"{prefix}/detail/<str:id>", view.as_view({"get": "retrieve"}), name=f"{prefix}-detail"),
        path(f"{prefix}/create", view.as_view({"post": "create"}), name=f"{prefix}-create"),
        path(f"{prefix}/update/<str:id>", view.as_view({"patch": "update"}), name=f"{prefix}-update"),
        path(f"{prefix}/delete/<str:id>", view.as_view({"delete": "destroy"}), name=f"{prefix}-delete"),
        path(f"{prefix}/restore/<str:id>", view.as_view({"patch": "restore"}), name=f"{prefix}-restore"),
    ]
