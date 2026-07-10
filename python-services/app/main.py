from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import reports, forecast

app = FastAPI(
    title="SalesFlow Python Services",
    description="Relatórios PDF e previsão de demanda",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(reports.router, prefix="/reports", tags=["Reports"])
app.include_router(forecast.router, prefix="/forecast", tags=["Forecast"])


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "service": "salesflow-python",
    }
