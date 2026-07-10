import { PYTHON_URL } from './api';

export interface ForecastResult {
  predictions: Array<{ month: string; predicted_sales: number }>;
  trend: string;
  confidence: number;
}

export interface SalesReportItem {
  product_name: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export const pythonApi = {
  async getForecastDemo(): Promise<ForecastResult> {
    const res = await fetch(`${PYTHON_URL}/forecast/demo`);
    if (!res.ok) throw new Error('Erro ao buscar previsão');
    return res.json();
  },

  async downloadSalesPdf(data: {
    title: string;
    period: string;
    items: SalesReportItem[];
    total_revenue: number;
  }): Promise<void> {
    const res = await fetch(`${PYTHON_URL}/reports/sales-pdf`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Erro ao gerar PDF');

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'relatorio-vendas.pdf';
    a.click();
    URL.revokeObjectURL(url);
  },
};
