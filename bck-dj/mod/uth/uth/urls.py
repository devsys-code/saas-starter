from django.urls import path

from mod.uth.uth.views import LoginView, LogoutView, MeView

urlpatterns = [
  path('auth/login/', LoginView.as_view(), name='authLogin'),
  path('auth/logout/', LogoutView.as_view(), name='authLogout'),
  path('auth/me/', MeView.as_view(), name='authMe'),
]
