from datetime import date, datetime, timedelta
from decimal import Decimal

from django.db.models import Sum
from django.db.models.functions import TruncDay, TruncMonth, TruncWeek
from django.utils import timezone
from rest_framework.decorators import api_view
from rest_framework.exceptions import ValidationError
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


# ---------------------------------------------------------------------------
# Reports: GET /api/reports/?period=daily|weekly|monthly&date_from=YYYY-MM-DD&date_to=YYYY-MM-DD
# ---------------------------------------------------------------------------

PERIODS = {
    "daily": TruncDay,
    "weekly": TruncWeek,  # weeks start on Monday
    "monthly": TruncMonth,
}
MAX_BUCKETS = 400  # e.g. daily reports can cover about a year


def bucket_start(day, period):
    if period == "monthly":
        return day.replace(day=1)
    if period == "weekly":
        return day - timedelta(days=day.weekday())
    return day


def next_bucket(day, period):
    if period == "monthly":
        return month_start(day, -1)
    if period == "weekly":
        return day + timedelta(days=7)
    return day + timedelta(days=1)


def bucket_labels(day, period):
    """(short label for the chart axis, full label for tooltips/tables)"""
    if period == "monthly":
        return day.strftime("%b"), day.strftime("%B %Y")
    if period == "weekly":
        return f"{day.day} {day:%b}", f"Week of {day.day} {day:%b %Y}"
    return f"{day.day} {day:%b}", f"{day.day} {day:%b %Y}"


def parse_date_param(request, name, default):
    value = request.query_params.get(name)
    if not value:
        return default
    try:
        return datetime.strptime(value, "%Y-%m-%d").date()
    except ValueError:
        raise ValidationError({name: "Enter a date in the format YYYY-MM-DD."})


def breakdown(queryset, field, choices, grand_total):
    labels = dict(choices)
    rows = queryset.values(field).annotate(total=Sum("amount")).order_by("-total")
    return [
        {
            field: row[field],
            "label": labels.get(row[field], row[field]),
            "total": money(row["total"]),
            "percent": round(float(row["total"] / grand_total * 100), 1) if grand_total else 0.0,
        }
        for row in rows
    ]


@api_view(["GET"])
def report(request):
    """Income vs expenses grouped by day/week/month, plus category/source breakdowns and savings."""
    today = timezone.localdate()
    period = request.query_params.get("period", "monthly")
    if period not in PERIODS:
        raise ValidationError({"period": "Choose daily, weekly or monthly."})

    date_to = parse_date_param(request, "date_to", today)
    date_from = parse_date_param(request, "date_from", month_start(today, 5))  # default: last 6 months
    if date_from > date_to:
        raise ValidationError({"date_from": "Start date must be before the end date."})

    # list every bucket in the range (so empty days/weeks/months still show as 0)
    buckets = []
    current = bucket_start(date_from, period)
    while current <= date_to:
        buckets.append(current)
        if len(buckets) > MAX_BUCKETS:
            raise ValidationError({"date_from": f"Date range is too long for a {period} report. Pick a shorter range or a bigger period."})
        current = next_bucket(current, period)

    incomes = Income.objects.filter(user=request.user, date__gte=date_from, date__lte=date_to)
    expenses = Expense.objects.filter(user=request.user, date__gte=date_from, date__lte=date_to)

    trunc = PERIODS[period]

    def grouped(queryset):
        rows = queryset.annotate(bucket=trunc("date")).values("bucket").annotate(total=Sum("amount"))
        return {row["bucket"]: row["total"] for row in rows}

    income_by_bucket = grouped(incomes)
    expense_by_bucket = grouped(expenses)

    series = []
    running_savings = Decimal("0")
    for start in buckets:
        inc = income_by_bucket.get(start, Decimal("0"))
        exp = expense_by_bucket.get(start, Decimal("0"))
        running_savings += inc - exp
        short_label, full_label = bucket_labels(start, period)
        series.append(
            {
                "start": start,
                "label": short_label,
                "full_label": full_label,
                "income": money(inc),
                "expenses": money(exp),
                "savings": money(inc - exp),
                "cumulative_savings": money(running_savings),
            }
        )

    total_income = total(incomes)
    total_expenses = total(expenses)
    savings = total_income - total_expenses

    return Response(
        {
            "period": period,
            "date_from": date_from,
            "date_to": date_to,
            "totals": {
                "income": money(total_income),
                "expenses": money(total_expenses),
                "savings": money(savings),
                # share of income that was saved, e.g. 25.0 means 25%
                "savings_rate": round(float(savings / total_income * 100), 1) if total_income else None,
                "average_expenses": money(total_expenses / len(buckets)),  # per day/week/month
            },
            "series": series,
            "categories": breakdown(expenses, "category", Expense.Category.choices, total_expenses),
            "income_sources": breakdown(incomes, "source", Income.Source.choices, total_income),
        }
    )
