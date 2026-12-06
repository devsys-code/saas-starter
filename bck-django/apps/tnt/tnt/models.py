from django.db import models

from apps.utl.models import BaseModel


class Tenant(BaseModel):
    name = models.CharField(max_length=120)
    slug = models.CharField(max_length=80, unique=True)

    class Meta:
        db_table = 'tenant'

    def __str__(self) -> str:
        return self.slug
