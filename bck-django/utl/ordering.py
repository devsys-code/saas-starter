from rest_framework.exceptions import ValidationError

_ORDER_DIRS = {"asc", "desc"}


def build_order_by(
    order_by: str | None,
    order_dir: str | None,
    allowed_fields: tuple[str, ...],
) -> tuple[str, ...]:
    """Return Django `order_by` clauses with default `created_at` DESC and `-id` tiebreak."""
    if order_dir is not None and order_dir not in _ORDER_DIRS:
        raise ValidationError({"order_dir": "Must be asc or desc."})
    if order_by is None and order_dir is None:
        return ("-created_at", "-id")
    field = order_by or "created_at"
    if field not in allowed_fields:
        allowed = ", ".join(allowed_fields)
        raise ValidationError({"order_by": f'Invalid order_by field "{field}". Allowed: {allowed}'})
    direction = order_dir or "desc"
    prefix = "" if direction == "asc" else "-"
    if field == "id":
        return (f"{prefix}id",)
    return (f"{prefix}{field}", "-id")
