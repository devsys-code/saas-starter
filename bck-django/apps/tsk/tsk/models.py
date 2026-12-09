from django.contrib.postgres.indexes import GinIndex
from django.db import models

from apps.utl.choices import TrafficStatus
from apps.utl.models import BaseModel


class Task(BaseModel):
    tenant = models.ForeignKey("tnt.Tenant", on_delete=models.CASCADE, related_name="tasks")
    user = models.ForeignKey(
        "usr.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="tasks",
    )
    title = models.CharField(max_length=150)
    description = models.TextField(null=True, blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    status = models.CharField(max_length=10, choices=TrafficStatus.choices, default=TrafficStatus.YELLOW)
    due_date = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "task"
        indexes = [
            models.Index(fields=["tenant", "is_active", "created_at", "deleted_at"]),
            models.Index(fields=["tenant", "is_active", "due_date", "deleted_at"]),
            models.Index(fields=["user"]),
            GinIndex(fields=["title"], name="task_title_trgm", opclasses=["gin_trgm_ops"]),
            GinIndex(fields=["description"], name="task_description_trgm", opclasses=["gin_trgm_ops"]),
        ]
