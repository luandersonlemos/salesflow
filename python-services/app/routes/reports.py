from io import BytesIO
from datetime import datetime

from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle

router = APIRouter()


class SalesReportItem(BaseModel):
    product_name: str
    quantity: int
    unit_price: float
    total: float


class SalesReportRequest(BaseModel):
    title: str = "Relatório de Vendas"
    period: str = "Mensal"
    items: list[SalesReportItem]
    total_revenue: float


@router.post("/sales-pdf")
async def generate_sales_pdf(request: SalesReportRequest):
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, topMargin=2 * cm, bottomMargin=2 * cm)
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "CustomTitle",
        parent=styles["Heading1"],
        fontSize=18,
        textColor=colors.HexColor("#1d4ed8"),
        spaceAfter=12,
    )

    elements = [
        Paragraph("SalesFlow", title_style),
        Paragraph(request.title, styles["Heading2"]),
        Paragraph(f"Período: {request.period}", styles["Normal"]),
        Paragraph(f"Gerado em: {datetime.now().strftime('%d/%m/%Y %H:%M')}", styles["Normal"]),
        Spacer(1, 20),
    ]

    table_data = [["Produto", "Qtd", "Preço Unit.", "Total"]]
    for item in request.items:
        table_data.append([
            item.product_name,
            str(item.quantity),
            f"R$ {item.unit_price:,.2f}",
            f"R$ {item.total:,.2f}",
        ])
    table_data.append(["", "", "TOTAL:", f"R$ {request.total_revenue:,.2f}"])

    table = Table(table_data, colWidths=[8 * cm, 2 * cm, 3 * cm, 3 * cm])
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#2563eb")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 10),
        ("ALIGN", (1, 0), (-1, -1), "RIGHT"),
        ("GRID", (0, 0), (-1, -2), 0.5, colors.grey),
        ("FONTNAME", (0, -1), (-1, -1), "Helvetica-Bold"),
        ("BACKGROUND", (0, -1), (-1, -1), colors.HexColor("#eff6ff")),
    ]))

    elements.append(table)
    doc.build(elements)
    buffer.seek(0)

    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=relatorio-vendas.pdf"},
    )
