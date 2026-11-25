from datetime import date
from decimal import Decimal

from rest_framework import serializers

MIN_AMOUNT = Decimal("0.01")
MAX_AMOUNT = Decimal("1000000000")  # 1 billion is plenty for personal finances
EARLIEST_DATE = date(2000, 1, 1)


def AmountField():
    """Money amount with friendly error messages (used by incomes, expenses and budgets)."""
    return serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        min_value=MIN_AMOUNT,
        max_value=MAX_AMOUNT,
        error_messages={
            "invalid": "Enter a valid amount, e.g. 12.50.",
            "min_value": "Amount must be greater than 0.",
            "max_value": "Amount is too large (max 1,000,000,000).",
            "max_digits": "Amount is too large (max 1,000,000,000).",
            "max_whole_digits": "Amount is too large (max 1,000,000,000).",
            "max_decimal_places": "Use at most 2 decimal places.",
        },
    )
