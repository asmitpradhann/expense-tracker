from decimal import Decimal

from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models

from transactions.models import Expense


class Budget(models.Model):
    """A spending limit for one calendar month.

    category = "" means the overall budget for the month (all expenses).
    Budgets belong to a single month, so a new month starts with no budgets (monthly reset).
    """

    OVERALL = ""

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="budgets")
    month = models.DateField(help_text="Always the 1st day of the month")
    category = models.CharField(max_length=20, choices=Expense.Category.choices, blank=True, default=OVERALL)
    amount = models.DecimalField(max_digits=12, decimal_places=2, validators=[MinValueValidator(Decimal("0.01"))])
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-month", "category"]
        constraints = [
            models.UniqueConstraint(fields=["user", "month", "category"], name="unique_budget_per_month_category"),
        ]

    def __str__(self):
        name = self.get_category_display() if self.category else "Overall"
        return f"{name} budget {self.amount} for {self.month:%Y-%m}"
