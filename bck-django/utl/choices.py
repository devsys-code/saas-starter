from django.db import models


class TrafficStatus(models.TextChoices):
    GREEN = "green", "green"
    YELLOW = "yellow", "yellow"
    RED = "red", "red"


class UserRole(models.TextChoices):
    TENANT = "tenant", "tenant"
    ADMIN = "admin", "admin"
    MEMBER = "member", "member"
    VIEWER = "viewer", "viewer"
