from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()


class HistoricalDataPoint(BaseModel):
    month: str
    sales: float


class ForecastRequest(BaseModel):
    history: list[HistoricalDataPoint]
    periods_ahead: int = 3


class ForecastResult(BaseModel):
    predictions: list[dict]
    trend: str
    confidence: float


def _calculate_growth(sales: list[float]) -> float:
    if len(sales) < 2:
        return 0.0
    changes = []
    for i in range(1, len(sales)):
        if sales[i - 1] != 0:
            changes.append((sales[i] - sales[i - 1]) / sales[i - 1])
    return sum(changes) / len(changes) if changes else 0.0


@router.post("/demand", response_model=ForecastResult)
async def forecast_demand(request: ForecastRequest):
    if len(request.history) < 2:
        return ForecastResult(
            predictions=[{"month": "N/A", "predicted_sales": 0}],
            trend="insufficient_data",
            confidence=0.0,
        )

    sales = [h.sales for h in request.history]
    avg_growth = _calculate_growth(sales)
    last_sales = sales[-1]

    predictions = []
    for i in range(1, request.periods_ahead + 1):
        predicted = last_sales * (1 + avg_growth) ** i
        predictions.append({
            "month": f"M+{i}",
            "predicted_sales": round(predicted, 2),
        })

    trend = "growing" if avg_growth > 0.02 else "declining" if avg_growth < -0.02 else "stable"
    confidence = min(0.95, max(0.3, 1 - abs(avg_growth) * 2))

    return ForecastResult(
        predictions=predictions,
        trend=trend,
        confidence=round(confidence, 2),
    )


@router.get("/demo")
async def demo_forecast():
    demo_history = [
        {"month": "Jan", "sales": 15000},
        {"month": "Fev", "sales": 18200},
        {"month": "Mar", "sales": 17800},
        {"month": "Abr", "sales": 21500},
        {"month": "Mai", "sales": 24200},
        {"month": "Jun", "sales": 26800},
    ]
    request = ForecastRequest(history=[HistoricalDataPoint(**h) for h in demo_history])
    return await forecast_demand(request)
