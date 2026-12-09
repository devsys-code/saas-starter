from django.contrib.postgres.indexes import GinIndex
from django.db import models

from apps.utl.models import BaseModel


class Currency(BaseModel):
    code = models.CharField(max_length=10, unique=True)
    name = models.CharField(max_length=80)
    symbol = models.CharField(max_length=10)
    decimals = models.IntegerField(default=2)
    is_base = models.BooleanField(default=False)
    allows_subscription = models.BooleanField(default=True)

    class Meta:
        db_table = "currency"
        indexes = [
            GinIndex(fields=["name"], name="currency_name_trgm", opclasses=["gin_trgm_ops"]),
        ]

    def __str__(self) -> str:
        return self.code
