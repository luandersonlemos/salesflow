<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { api } from '@/services/api';
import { pythonApi, type ForecastResult } from '@/services/python';
import { useToast } from '@/composables/useToast';

interface Stats {
  totalOrders: number;
  totalProducts: number;
  totalCustomers: number;
  totalRevenue: number;
  recentOrders: Array<{ id: string; total: number; status: string; customer: { name: string } }>;
  lowStockProducts: Array<{ id: string; name: string; stock: number; sku: string }>;
}

interface Order {
  id: string;
  total: number;
  status: string;
  items: Array<{ quantity: number; unitPrice: number; product: { name: string } }>;
}

const toast = useToast();
const stats = ref<Stats | null>(null);
const forecast = ref<ForecastResult | null>(null);
const loading = ref(true);
const loadingForecast = ref(false);
const loadingPdf = ref(false);

onMounted(async () => {
  try {
    stats.value = await api.get<Stats>('/api/dashboard/stats');
  } catch {
    toast.show('Erro ao carregar dashboard', 'error');
  } finally {
    loading.value = false;
  }
});

async function loadForecast() {
  loadingForecast.value = true;
  try {
    forecast.value = await pythonApi.getForecastDemo();
    toast.show('Previsão carregada com sucesso', 'success');
  } catch {
    toast.show('Erro ao carregar previsão', 'error');
  } finally {
    loadingForecast.value = false;
  }
}

async function generatePdf() {
  loadingPdf.value = true;
  try {
    const orders = await api.get<Order[]>('/api/orders');
    const items = orders.flatMap((order) =>
      order.items.map((item) => ({
        product_name: item.product.name,
        quantity: item.quantity,
        unit_price: item.unitPrice,
        total: item.quantity * item.unitPrice,
      }))
    );

    if (items.length === 0) {
      toast.show('Nenhum pedido para gerar relatório', 'info');
      return;
    }

    const totalRevenue = items.reduce((sum, i) => sum + i.total, 0);
    await pythonApi.downloadSalesPdf({
      title: 'Relatório de Vendas',
      period: new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }),
      items,
      total_revenue: totalRevenue,
    });
    toast.show('PDF gerado com sucesso', 'success');
  } catch {
    toast.show('Erro ao gerar PDF', 'error');
  } finally {
    loadingPdf.value = false;
  }
}

function formatCurrency(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

const statusLabels: Record<string, string> = {
  PENDING: 'Pendente',
  CONFIRMED: 'Confirmado',
  SHIPPED: 'Enviado',
  DELIVERED: 'Entregue',
  CANCELLED: 'Cancelado',
};

const trendLabels: Record<string, string> = {
  growing: 'Em crescimento',
  declining: 'Em queda',
  stable: 'Estável',
  insufficient_data: 'Dados insuficientes',
};
</script>

<template>
  <div>
    <div class="flex flex-wrap justify-between items-center gap-4 mb-6">
      <h2 class="text-2xl font-bold text-gray-900">Dashboard</h2>
      <div class="flex gap-3">
        <button @click="loadForecast" class="btn-secondary" :disabled="loadingForecast">
          {{ loadingForecast ? 'Carregando...' : '📈 Previsão de Demanda' }}
        </button>
        <button @click="generatePdf" class="btn-primary" :disabled="loadingPdf">
          {{ loadingPdf ? 'Gerando...' : '📄 Gerar Relatório PDF' }}
        </button>
      </div>
    </div>

    <div v-if="loading" class="text-gray-500">Carregando...</div>

    <template v-else-if="stats">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div class="card">
          <p class="text-sm text-gray-500">Receita Total</p>
          <p class="text-2xl font-bold text-brand-600 mt-1">{{ formatCurrency(stats.totalRevenue) }}</p>
        </div>
        <div class="card">
          <p class="text-sm text-gray-500">Pedidos</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ stats.totalOrders }}</p>
        </div>
        <div class="card">
          <p class="text-sm text-gray-500">Produtos</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ stats.totalProducts }}</p>
        </div>
        <div class="card">
          <p class="text-sm text-gray-500">Clientes</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ stats.totalCustomers }}</p>
        </div>
      </div>

      <div v-if="forecast" class="card mb-6">
        <h3 class="font-semibold text-gray-900 mb-4">Previsão de Demanda (Python)</h3>
        <div class="flex flex-wrap gap-4 mb-4 text-sm">
          <span class="px-3 py-1 bg-brand-50 text-brand-700 rounded-full">
            Tendência: {{ trendLabels[forecast.trend] || forecast.trend }}
          </span>
          <span class="px-3 py-1 bg-gray-100 text-gray-700 rounded-full">
            Confiança: {{ (forecast.confidence * 100).toFixed(0) }}%
          </span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div v-for="pred in forecast.predictions" :key="pred.month" class="bg-gray-50 rounded-lg p-4 text-center">
            <p class="text-xs text-gray-500">{{ pred.month }}</p>
            <p class="text-lg font-bold text-brand-600">{{ formatCurrency(pred.predicted_sales) }}</p>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="card">
          <h3 class="font-semibold text-gray-900 mb-4">Pedidos Recentes</h3>
          <div v-if="stats.recentOrders.length === 0" class="text-gray-400 text-sm">Nenhum pedido</div>
          <div v-for="order in stats.recentOrders" :key="order.id" class="flex justify-between py-3 border-b last:border-0">
            <div>
              <p class="font-medium text-sm">{{ order.customer.name }}</p>
              <p class="text-xs text-gray-500">{{ statusLabels[order.status] || order.status }}</p>
            </div>
            <p class="font-medium text-sm">{{ formatCurrency(order.total) }}</p>
          </div>
        </div>

        <div class="card">
          <h3 class="font-semibold text-gray-900 mb-4">Estoque Baixo</h3>
          <div v-if="stats.lowStockProducts.length === 0" class="text-gray-400 text-sm">Estoque OK</div>
          <div v-for="product in stats.lowStockProducts" :key="product.id" class="flex justify-between py-3 border-b last:border-0">
            <div>
              <p class="font-medium text-sm">{{ product.name }}</p>
              <p class="text-xs text-gray-500">{{ product.sku }}</p>
            </div>
            <span class="text-sm font-medium" :class="product.stock <= 5 ? 'text-red-500' : 'text-yellow-500'">
              {{ product.stock }} un.
            </span>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
