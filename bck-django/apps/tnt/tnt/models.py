from django.db import models

from apps.utl.models import BaseModel


class Tenant(BaseModel):
    name = models.CharField(max_length=120)
    slug = models.CharField(max_length=80, unique=True)
    country_code = models.CharField(max_length=2, default="US")
    reference_currency = models.ForeignKey(
        "cur.Currency",
        on_delete=models.PROTECT,
        related_name="ref_tenants",
        db_index=False,
    )
    currency = models.ForeignKey(
        "cur.Currency",
        on_delete=models.PROTECT,
        related_name="tenants",
        db_index=False,
    )

    class Meta:
        db_table = "tenant"
        indexes = [
            models.Index(fields=["reference_currency"], name="tenant_ref_cur_idx"),
            models.Index(fields=["currency"], name="tenant_cur_idx"),
        ]

    def __str__(self) -> str:
        return self.slug
