from apps.usr.per.models import Person
from apps.utl.serializers import StrictModelSerializer


class PersonSerializer(StrictModelSerializer):
    class Meta:
        model = Person
        fields = [
            "id",
            "user_id",
            "first_name",
            "last_name",
            "phone",
            "is_active",
            "created_at",
            "updated_at",
            "deleted_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "deleted_at"]
        extra_kwargs = {
            "first_name": {"max_length": 80},
            "last_name": {"max_length": 80},
            "phone": {"max_length": 30, "required": False, "allow_null": True},
        }
