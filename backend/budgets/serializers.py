from datetime import date, datetime

from rest_framework import serializers

from transactions.fields import EARLIEST_DATE, AmountField

from .models import Budget


def parse_month(value):
    """'2026-11' -> date(2026, 11, 1). Raises ValueError if invalid."""
    return datetime.strptime(str(value), "%Y-%m").date().replace(day=1)


class MonthField(serializers.Field):
    """Month written as 'YYYY-MM' in the API, stored as the 1st day of the month."""

    default_error_messages = {"invalid": "Enter a month in the format YYYY-MM."}

    def to_internal_value(self, data):
        try:
            month = parse_month(data)
        except (TypeError, ValueError):
            self.fail("invalid")
        if month < EARLIEST_DATE:
            raise serializers.ValidationError("Month must be in the year 2000 or later.")
        return month

    def to_representation(self, value: date):
        return value.strftime("%Y-%m")


class BudgetSerializer(serializers.ModelSerializer):
    month = MonthField()
    amount = AmountField()
    category_display = serializers.SerializerMethodField()

    class Meta:
        model = Budget
        fields = ("id", "month", "category", "category_display", "amount", "created_at", "updated_at")
        read_only_fields = ("id", "created_at", "updated_at")

    def get_category_display(self, obj):
        return obj.get_category_display() if obj.category else "Overall"

    def validate(self, attrs):
        # only one budget per (month, category) for each user
        user = self.context["request"].user
        month = attrs.get("month", getattr(self.instance, "month", None))
        category = attrs.get("category", getattr(self.instance, "category", Budget.OVERALL))
        duplicates = Budget.objects.filter(user=user, month=month, category=category)
        if self.instance:
            duplicates = duplicates.exclude(pk=self.instance.pk)
        if duplicates.exists():
            name = "an overall budget" if not category else "a budget for this category"
            raise serializers.ValidationError({"category": f"You already have {name} in {month:%B %Y}."})
        return attrs
