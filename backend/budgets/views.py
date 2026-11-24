from decimal import Decimal

from django.db.models import Sum
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from reports.views import month_start
from transactions.models import Expense

from .models import Budget
from .serializers import BudgetSerializer, parse_month

WARNING_PERCENT = 80  # "approaching" the budget from this percentage


def month_from_query(request, param="month"):
    """Read ?month=YYYY-MM, defaulting to the current month."""
    value = request.query_params.get(param)
    if not value:
        return month_start(timezone.localdate())
    try:
        return parse_month(value)
    except ValueError:
        raise ValidationError({param: "Enter a month in the format YYYY-MM."})


def budget_state(percent):
    if percent > 100:
        return "exceeded"
    if percent >= WARNING_PERCENT:
        return "warning"
    return "ok"


class BudgetViewSet(viewsets.ModelViewSet):
    serializer_class = BudgetSerializer
    pagination_class = None  # a user only has a handful of budgets per month
    filter_backends = []

    def get_queryset(self):
        queryset = Budget.objects.filter(user=self.request.user)
        if "month" in self.request.query_params:
            queryset = queryset.filter(month=month_from_query(self.request))
        return queryset

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=["get"])
    def status(self, request):
        """Spending vs budget for every budget in ?month=YYYY-MM (default: this month)."""
        month = month_from_query(request)
        next_month = month_start(month, -1)

        expenses = Expense.objects.filter(user=request.user, date__gte=month, date__lt=next_month)
        spent_by_category = {
            row["category"]: row["total"] for row in expenses.values("category").annotate(total=Sum("amount"))
        }
        spent_overall = sum(spent_by_category.values(), Decimal("0"))

        items = []
        for budget in Budget.objects.filter(user=request.user, month=month).order_by("category"):
            spent = spent_overall if budget.category == Budget.OVERALL else spent_by_category.get(budget.category, Decimal("0"))
            percent = float(spent / budget.amount * 100)
            items.append(
                {
                    "id": budget.id,
                    "category": budget.category,
                    "category_display": budget.get_category_display() if budget.category else "Overall",
                    "amount": f"{budget.amount:.2f}",
                    "spent": f"{spent:.2f}",
                    "remaining": f"{budget.amount - spent:.2f}",
                    "percent": round(percent, 1),
                    "state": budget_state(percent),
                }
            )

        return Response({"month": month.strftime("%Y-%m"), "warning_percent": WARNING_PERCENT, "budgets": items})

    @action(detail=False, methods=["post"])
    def copy(self, request):
        """Copy budgets from one month to another: body {"from_month": "2026-10", "to_month": "2026-11"}.

        Budgets that already exist in the target month are left alone.
        """
        try:
            from_month = parse_month(request.data.get("from_month"))
            to_month = parse_month(request.data.get("to_month"))
        except (TypeError, ValueError):
            raise ValidationError({"detail": "from_month and to_month must be in the format YYYY-MM."})
        if from_month == to_month:
            raise ValidationError({"detail": "Choose two different months."})

        source = Budget.objects.filter(user=request.user, month=from_month)
        existing = set(Budget.objects.filter(user=request.user, month=to_month).values_list("category", flat=True))
        new_budgets = [
            Budget(user=request.user, month=to_month, category=b.category, amount=b.amount)
            for b in source
            if b.category not in existing
        ]
        Budget.objects.bulk_create(new_budgets)
        return Response(
            {"copied": len(new_budgets), "skipped": source.count() - len(new_budgets)},
            status=status.HTTP_201_CREATED if new_budgets else status.HTTP_200_OK,
        )
