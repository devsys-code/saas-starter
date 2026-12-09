import pytest
from rest_framework.exceptions import ValidationError

from utl.ordering import build_order_by

ALLOWED = ("id", "title", "created_at")


def test_default_order_is_created_at_desc_and_id_desc():
    assert build_order_by(None, None, ALLOWED) == ("-created_at", "-id")


def test_requested_field_with_tiebreak():
    assert build_order_by("title", "asc", ALLOWED) == ("title", "-id")


def test_omitted_order_dir_defaults_to_desc():
    assert build_order_by("title", None, ALLOWED) == ("-title", "-id")


def test_id_primary_does_not_duplicate_tiebreak():
    assert build_order_by("id", "asc", ALLOWED) == ("id",)


def test_rejects_disallowed_order_by_or_order_dir():
    with pytest.raises(ValidationError):
        build_order_by("unknown", "asc", ALLOWED)
    with pytest.raises(ValidationError):
        build_order_by("title", "sideways", ALLOWED)
