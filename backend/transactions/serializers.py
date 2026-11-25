from datetime import timedelta

from django.utils import timezone
from rest_framework import serializers

from .fields import EARLIEST_DATE, AmountField
from .models import Expense, Income


class TransactionSerializerMixin(serializers.Serializer):
    amount = AmountField()

    def validate_date(self, value):
        # The server runs in UTC but users can be ahead of UTC (e.g. Nepal is UTC+5:45),
        # so "today" for them can be "tomorrow" for the server. Allow one day of slack;
        # the frontend form already blocks future dates using the user's own clock.
        if value > timezone.localdate() + timedelta(days=1):
            raise serializers.ValidationError("Date cannot be in the future.")
        if value < EARLIEST_DATE:
            raise serializers.ValidationError("Date must be in the year 2000 or later.")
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
