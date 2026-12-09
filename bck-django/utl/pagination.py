import math

MAX_PAGE_SIZE = 1000
MAX_EXPORT_SIZE = 10000
DEFAULT_PAGE_SIZE = 10


def paginate(queryset, page: int, size: int) -> dict:
    """Paginate a Django queryset (with `size=0` capped at `MAX_EXPORT_SIZE`)."""
    count = queryset.count()
    if size == 0:
        results = list(queryset[:MAX_EXPORT_SIZE])
        has_items = count > 0
        return {
            "count": count,
            "page": 1,
            "size": 0,
            "next": None,
            "previous": None,
            "first": 1 if has_items else None,
            "last": 1 if has_items else None,
            "results": results,
        }
    size = min(size, MAX_PAGE_SIZE)
    start = (page - 1) * size
    results = list(queryset[start : start + size])
    total_pages = math.ceil(count / size) if size else 0
    return {
        "count": count,
        "page": page,
        "size": size,
        "next": page + 1 if page < total_pages else None,
        "previous": page - 1 if page > 1 else None,
        "first": 1 if total_pages else None,
        "last": total_pages or None,
        "results": results,
    }
