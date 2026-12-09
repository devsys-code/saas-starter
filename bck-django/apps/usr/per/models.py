from django.db import models

from apps.utl.models import BaseModel


class Person(BaseModel):
    user = models.OneToOneField("usr.User", on_delete=models.CASCADE, related_name="person")
    first_name = models.CharField(max_length=80)
    last_name = models.CharField(max_length=80)
    phone = models.CharField(max_length=30, null=True, blank=True)

    class Meta:
        db_table = "person"
