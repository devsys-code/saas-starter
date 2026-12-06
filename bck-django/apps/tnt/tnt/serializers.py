from rest_framework import serializers

from apps.tnt.tnt.models import Tenant
from apps.utl.serializers import StrictModelSerializer


class TenantSerializer(StrictModelSerializer):
    slug = serializers.RegexField(r'^[a-z0-9-]+$', max_length=80)

    class Meta:
        model = Tenant
        fields = [
            'id',
            'name',
            'slug',
            'is_active',
            'created_at',
            'updated_at',
            'deleted_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'deleted_at']
        extra_kwargs = {
            'name': {'max_length': 120},
        }
