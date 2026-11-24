from django.contrib import admin

from .models import Expense, Income


@admin.register(Income)
class IncomeAdmin(admin.ModelAdmin):
    list_display = ("date", "user", "source", "amount", "description")
    list_filter = ("source", "date")
    search_fields = ("description", "user__email")


@admin.register(Expense)
class ExpenseAdmin(admin.ModelAdmin):
    list_display = ("date", "user", "category", "amount", "payment_method", "description")
    list_filter = ("category", "payment_method", "date")
    search_fields = ("description", "user__email")
