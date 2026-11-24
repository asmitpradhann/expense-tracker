from decimal import Decimal

from django.utils import timezone
from rest_framework import serializers

from .models import Expense, Income


class TransactionSerializerMixin(serializers.Serializer):
    # Explicit field so the API rejects 0 / negative amounts with a clear message.
    amount = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        min_value=Decimal("0.01"),
        error_messages={"min_value": "Amount must be greater than 0."},
    )

    def validate_date(self, value):
        if value > timezone.localdate():
            raise serializers.ValidationError("Date cannot be in the future.")
        return value


class IncomeSerializer(TransactionSerializerMixin, serializers.ModelSerializer):
    source_display = serializers.CharField(source="get_source_display", read_only=True)

    class Meta:
        model = Income
        fields = ("id", "source", "source_display", "amount", "date", "description", "created_at", "updated_at")
        read_only_fields = ("id", "created_at", "updated_at")


class ExpenseSerializer(TransactionSerializerMixin, serializers.ModelSerializer):
    category_display = serializers.CharField(source="get_category_display", read_only=True)
    payment_method_display = serializers.CharField(source="get_payment_method_display", read_only=True)

    class Meta:
        model = Expense
        fields = (
            "id",
            "category",
            "category_display",
            "amount",
            "date",
            "payment_method",
            "payment_method_display",
            "description",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")
