from decimal import Decimal

from django.db.models import Sum
from rest_framework import viewsets

from .filters import ExpenseFilter, IncomeFilter
from .models import Expense, Income
from .serializers import ExpenseSerializer, IncomeSerializer


class UserTransactionViewSet(viewsets.ModelViewSet):
    """CRUD limited to the logged-in user's own records.

    Other users' records are simply not in the queryset, so they return 404.
    The list response also includes `total` = sum of all records matching the filters.
    """

    search_fields = ["description"]
    ordering_fields = ["date", "amount", "created_at"]

    def get_queryset(self):
        return self.queryset.model.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def list(self, request, *args, **kwargs):
        filtered = self.filter_queryset(self.get_queryset())
        total = filtered.aggregate(total=Sum("amount"))["total"] or Decimal("0")
        response = super().list(request, *args, **kwargs)
        response.data["total"] = f"{total:.2f}"
        return response


class IncomeViewSet(UserTransactionViewSet):
    queryset = Income.objects.all()
    serializer_class = IncomeSerializer
    filterset_class = IncomeFilter


class ExpenseViewSet(UserTransactionViewSet):
    queryset = Expense.objects.all()
    serializer_class = ExpenseSerializer
    filterset_class = ExpenseFilter
