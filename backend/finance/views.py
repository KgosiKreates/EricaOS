import requests
import pycountry
from django.shortcuts import render
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db import transaction

from .models import CurrencyCard, WatchedCurrency


# Create your views here.
def serialize_currency(code: str):
    currency = pycountry.currencies.get(alpha_3=code)
    return {"name": currency.name, "currency_code": currency.alpha_3} if currency else code


def fetch_rates(base):
    url = f"https://fxapi.app/api/{base}.json"

    res = requests.get(url)

    res.raise_for_status()
    return res.json().get("rates", {})


class RatesView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, base):
        try:
            rates = fetch_rates(base.upper())
        except requests.RequestException:
            return Response({"detail": "Rates service unavailable."}, status=502)

        return Response({"base": base.upper(), "rates": rates})


    def post(self, request, base):

        rates = request.data.get("rates")

        codes = {r.upper() for r in rates}
        invalid = [c for c in codes if not pycountry.currencies.get(alpha_3=c)]
        if invalid:
            return Response(
                {"detail": f"Unknown currency codes: {', '.join(sorted(invalid))}"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        card, _ = CurrencyCard.objects.get_or_create(user=request.user)

        with transaction.atomic():
            for code in codes:
                card.currencies.get_or_create(currency=code)

        return Response(
            {"rates": list(card.currencies.values_list("currency", flat=True))},
            status=status.HTTP_201_CREATED,
        )
    
class CurrencyCardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        card, _ = CurrencyCard.objects.get_or_create(user=request.user)

        base = card.base_currency
        symbols = list(
            card.currencies.values_list("currency", flat=True)
        )

        if not symbols:
            return Response({
                "base": serialize_currency(base),
                "rates": []
            })
        
        rates = fetch_rates(base)

        return Response({
            "base": serialize_currency(base),
            "rates": [
                {
                    "code": code,
                    "name": serialize_currency(code)["name"],
                    "value": rates.get(code)
                }
                for code in symbols
            ]
        })