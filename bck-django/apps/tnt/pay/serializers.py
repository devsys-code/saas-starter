from rest_framework import serializers

from apps.tnt.pay.models import Payment
from apps.utl.choices import TrafficStatus
from apps.utl.serializers import DateAsDateTimeField, StrictModelSerializer


class PaymentSerializer(StrictModelSerializer):
    paid_at = DateAsDateTimeField(required=False, allow_null=True)
    status = serializers.ChoiceField(choices=TrafficStatus.choices, required=False, default=TrafficStatus.GREEN)
    amount = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=0)

    class Meta:
        model = Payment
        fields = [
            'id',
            'subscription_id',
            'amount',
            'currency',
            'status',
            'paid_at',
            'is_active',
            'created_at',
            'updated_at',
            'deleted_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'deleted_at']
        extra_kwargs = {'currency': {'max_length': 10, 'default': 'USD', 'required': False}}
