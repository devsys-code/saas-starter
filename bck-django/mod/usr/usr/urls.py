from django.urls import path

from mod.usr.usr.views import UserDetailView, UserUpdateView

urlpatterns = [
    path("user/detail/<str:id>", UserDetailView.as_view(), name="user-detail"),
    path("user/update/<str:id>", UserUpdateView.as_view(), name="user-update"),
]
