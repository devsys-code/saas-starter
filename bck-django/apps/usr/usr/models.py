from django.db import models

from apps.utl.choices import UserRole
from apps.utl.models import BaseModel


class User(BaseModel):
    tenant = models.ForeignKey("tnt.Tenant", on_delete=models.CASCADE, related_name="users")
    email = models.CharField(max_length=150)
    password = models.CharField(max_length=255)
    role = models.CharField(max_length=20, choices=UserRole.choices, default=UserRole.MEMBER)

    class Meta:
        db_table = "user"
        constraints = [
            models.UniqueConstraint(fields=["tenant", "email"], name="user_tenant_id_email_key"),
        ]
        indexes = [
            models.Index(fields=["tenant", "is_active", "created_at", "deleted_at"]),
            models.Index(fields=["email"]),
        ]

    @property
    def is_authenticated(self) -> bool:
        return True

    @property
    def is_anonymous(self) -> bool:
        return False
