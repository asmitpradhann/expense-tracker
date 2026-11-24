from datetime import date
from decimal import Decimal

from django.db.models import Sum
from django.db.models.functions import TruncMonth
from django.utils import timezone
from rest_framework.decorators import api_view
from rest_framework.response import Response

from transactions.models import Expense, Income

TREND_MONTHS = 6
RECENT_COUNT = 5


def money(value):
    """Decimal -> string with 2 decimals (same format the transaction API uses)."""
    return f"{(value or Decimal('0')):.2f}"


def total(queryset):
    return queryset.aggregate(total=Sum("amount"))["total"] or Decimal("0")


def month_start(day, months_back=0):
    """First day of the month that is `months_back` months before `day`'s month."""
    month_index = day.year * 12 + (day.month - 1) - months_back
    return date(month_index // 12, month_index % 12 + 1, 1)


def monthly_totals(queryset, since):
    rows = (
        queryset.filter(date__gte=since)
        .annotate(month=TruncMonth("date"))
        .values("month")
        .annotate(total=Sum("amount"))
    )
    return {row["month"]: row["total"] for row in rows}


@api_view(["GET"])
def dashboard_summary(request):
    """Everything the dashboard needs, calculated from the user's records on every request."""
    incomes = Income.objects.filter(user=request.user)
    expenses = Expense.objects.filter(user=request.user)

    today = timezone.localdate()
    this_month = month_start(today)
    next_month = month_start(today, -1)

    # all-time totals
    total_income = total(incomes)
    total_expenses = total(expenses)

    # this calendar month
    month_income = total(incomes.filter(date__gte=this_month, date__lt=next_month))
    month_expenses_qs = expenses.filter(date__gte=this_month, date__lt=next_month)
    month_expenses = total(month_expenses_qs)

    # this month's spending per category, biggest first
    labels = dict(Expense.Category.choices)
    by_category = month_expenses_qs.values("category").annotate(total=Sum("amount")).order_by("-total")
    category_breakdown = [
        {"category": row["category"], "label": labels.get(row["category"], row["category"]), "total": money(row["total"])}
        for row in by_category
    ]

    # last 6 months (including this one), months with no records show 0
    trend_start = month_start(today, TREND_MONTHS - 1)
    income_by_month = monthly_totals(incomes, trend_start)
    expense_by_month = monthly_totals(expenses, trend_start)
    monthly_trend = []
    for i in range(TREND_MONTHS - 1, -1, -1):
        month = month_start(today, i)
        inc = income_by_month.get(month, Decimal("0"))
        exp = expense_by_month.get(month, Decimal("0"))
        monthly_trend.append(
            {
                "month": month.strftime("%Y-%m"),
                "label": month.strftime("%b %Y"),
                "income": money(inc),
                "expenses": money(exp),
                "savings": money(inc - exp),
            }
        )

    # newest incomes and expenses mixed together
    recent = [
        {
            "id": i.id,
            "type": "income",
            "label": i.get_source_display(),
            "amount": money(i.amount),
            "date": i.date,
            "description": i.description,
            "created_at": i.created_at,
        }
        for i in incomes.order_by("-date", "-created_at")[:RECENT_COUNT]
    ] + [
        {
            "id": e.id,
            "type": "expense",
            "label": e.get_category_display(),
            "amount": money(e.amount),
            "date": e.date,
            "description": e.description,
            "created_at": e.created_at,
        }
        for e in expenses.order_by("-date", "-created_at")[:RECENT_COUNT]
    ]
    recent.sort(key=lambda t: (t["date"], t["created_at"]), reverse=True)
    for t in recent:
        del t["created_at"]

    return Response(
        {
            "total_income": money(total_income),
            "total_expenses": money(total_expenses),
            "balance": money(total_income - total_expenses),
            "this_month": {
                "month": this_month.strftime("%Y-%m"),
                "income": money(month_income),
                "expenses": money(month_expenses),
                "savings": money(month_income - month_expenses),
            },
            "recent_transactions": recent[:RECENT_COUNT],
            "category_breakdown": category_breakdown,
            "monthly_trend": monthly_trend,
        }
    )
