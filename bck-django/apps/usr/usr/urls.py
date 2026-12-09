from django.urls import path

from apps.usr.usr.views import UserViewSet

urlpatterns = [
    path("user", UserViewSet.as_view({"get": "list"}), name="user-list"),
    path("user/detail/<str:id>", UserViewSet.as_view({"get": "retrieve"}), name="user-detail"),
    path("user/update/<str:id>", UserViewSet.as_view({"patch": "update"}), name="user-update"),
]
