from django.contrib.postgres.indexes import GinIndex
from django.db import models

from apps.utl.models import BaseModel


class ExchangeRate(BaseModel):
    from_currency = models.ForeignKey(
        "cur.Currency",
        on_delete=models.PROTECT,
        related_name="rates_from",
        db_index=False,
    )
    to_currency = models.ForeignKey(
        "cur.Currency",
        on_delete=models.PROTECT,
        related_name="rates_to",
        db_index=False,
    )
    rate = models.DecimalField(max_digits=18, decimal_places=6)
    effective_at = models.DateTimeField()
    source = models.CharField(max_length=50, null=True, blank=True)

    class Meta:
        db_table = "exchange_rate"
        indexes = [
            models.Index(
                fields=["from_currency", "to_currency", "is_active", "effective_at"],
                name="fxr_pair_active_eff_idx",
            ),
            GinIndex(fields=["source"], name="fxr_source_trgm", opclasses=["gin_trgm_ops"]),
        ]
