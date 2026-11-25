import pytest
from django.core.cache import cache


@pytest.fixture(autouse=True)
def clear_rate_limits():
    """Rate-limit counters live in the cache; reset them so tests don't affect each other."""
    cache.clear()
    yield
    cache.clear()
