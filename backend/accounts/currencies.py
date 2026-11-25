# Currencies a user can pick in Settings (ISO 4217 code, name).
CURRENCIES = [
    ("USD", "US Dollar"),
    ("EUR", "Euro"),
    ("GBP", "British Pound"),
    ("NPR", "Nepalese Rupee"),
    ("INR", "Indian Rupee"),
    ("PKR", "Pakistani Rupee"),
    ("BDT", "Bangladeshi Taka"),
    ("LKR", "Sri Lankan Rupee"),
    ("CNY", "Chinese Yuan"),
    ("JPY", "Japanese Yen"),
    ("KRW", "South Korean Won"),
    ("SGD", "Singapore Dollar"),
    ("AED", "UAE Dirham"),
    ("AUD", "Australian Dollar"),
    ("CAD", "Canadian Dollar"),
]

CURRENCY_CODES = {code for code, _ in CURRENCIES}
