
from math import ceil


def paginate_query(query, page: int = 1, page_size: int = 20):
    if page < 1:
        raise ValueError("Page must be at least 1")

    if page_size < 1 or page_size > 100:
        raise ValueError("Page size must be between 1 and 100")

    total_items = query.count()

    items = (
        query
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    total_pages = ceil(total_items / page_size) if total_items else 0

    return {
        "items": items,
        "total_items": total_items,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages
    }
