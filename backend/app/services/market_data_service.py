import json
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

from fastapi import HTTPException, status

from app.config import settings

ALPHA_VANTAGE_URL = "https://www.alphavantage.co/query"
REQUEST_TIMEOUT_SECONDS = 10


def fetch_alpha_vantage_data(
    function: str,
    **parameters: str,
) -> dict[str, Any]:
    if not settings.ALPHA_VANTAGE_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Market data is not configured",
        )

    request_parameters = {
        "function": function,
        "apikey": settings.ALPHA_VANTAGE_API_KEY,
        **parameters,
    }
    request = Request(
        f"{ALPHA_VANTAGE_URL}?{urlencode(request_parameters)}",
        headers={"User-Agent": "StockWatch/1.0"},
    )

    try:
        with urlopen(request, timeout=REQUEST_TIMEOUT_SECONDS) as response:
            payload: Any = json.load(response)
    except (HTTPError, URLError, TimeoutError, json.JSONDecodeError):
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Unable to retrieve market data",
        )

    if not isinstance(payload, dict):
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Market data provider returned an invalid response",
        )

    if "Note" in payload:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Market data rate limit reached. Please try again later",
        )

    if "Information" in payload or "Error Message" in payload:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Market data provider returned an error",
        )

    return payload
