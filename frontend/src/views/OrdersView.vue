<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { api } from '@/services/api';
import { useToast } from '@/composables/useToast';

interface Order {
  id: string;
  total: number;
  status: string;
  createdAt: string;
  customer: { id: string; name: string; email: string };
  items: Array<{ quantity: number; unitPrice: number; product: { id: string; name: string } }>;
}

interface Customer {
  id: string;
  name: string;
}

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
}

interface OrderItem {
  productId: string;
  quantity: number;
}

const toast = useToast();
const orders = ref<Order[]>([]);
const customers = ref<Customer[]>([]);
const products = ref<Product[]>([]);
const loading = ref(true);
const showForm = ref(false);
const saving = ref(false);
const search = ref('');
const statusFilter = ref('');

const form = ref({
  customerId: '',
  items: [{ productId: '', quantity: 1 }] as OrderItem[],
});

const statusLabels: Record<string, string> = {
  PENDING: 'Pendente',
  CONFIRMED: 'Confirmado',
  SHIPPED: 'Enviado',
  DELIVERED: 'Entregue',
  CANCELLED: 'Cancelado',
};

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  SHIPPED: 'bg-purple-100 text-purple-800',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
};

const filteredOrders = computed(() => {
  let result = orders.value;
  if (statusFilter.value) {
    result = result.filter((o) => o.status === statusFilter.value);
  }
  const q = search.value.toLowerCase().trim();
  if (q) {
    result = result.filter(
      (o) =>
        o.customer.name.toLowerCase().includes(q) ||
        o.customer.email.toLowerCase().includes(q)
    );
  }
  return result;
});

const pageSize = 5;
const currentPageLocal = ref(1);
const totalPagesLocal = computed(() => Math.max(1, Math.ceil(filteredOrders.value.length / pageSize)));
const paginatedOrders = computed(() => {
  const page = Math.min(currentPageLocal.value, totalPagesLocal.value);
  const start = (page - 1) * pageSize;
  return filteredOrders.value.slice(start, start + pageSize);
});

onMounted(loadAll);

async function loadAll() {
  loading.value = true;
  try {
    const [ordersData, customersData, productsData] = await Promise.all([
      api.get<Order[]>('/api/orders'),
      api.get<Customer[]>('/api/customers'),
      api.get<Product[]>('/api/products'),
    ]);
    orders.value = ordersData;
    customers.value = customersData;
    products.value = productsData;
  } catch {
    toast.show('Erro ao carregar pedidos', 'error');
  } finally {
    loading.value = false;
  }
}

function addItem() {
  form.value.items.push({ productId: '', quantity: 1 });
}

function removeItem(index: number) {
  if (form.value.items.length > 1) {
    form.value.items.splice(index, 1);
  }
}

async function createOrder() {
  if (!form.value.customerId) {
    toast.show('Selecione um cliente', 'error');
    return;
  }
  const validItems = form.value.items.filter((i) => i.productId && i.quantity > 0);
  if (validItems.length === 0) {
    toast.show('Adicione pelo menos um produto', 'error');
    return;
  }

  saving.value = true;
  try {
    await api.post('/api/orders', {
      customerId: form.value.customerId,
      items: validItems,
    });
    toast.show('Pedido criado com sucesso', 'success');
    showForm.value = false;
    form.value = { customerId: '', items: [{ productId: '', quantity: 1 }] };
    await loadAll();
  } catch (e: any) {
    toast.show(e.message || 'Erro ao criar pedido', 'error');
  } finally {
    saving.value = false;
  }
}

async function updateStatus(orderId: string, status: string) {
  try {
    await api.patch(`/api/orders/${orderId}/status`, { status });
    toast.show('Status atualizado', 'success');
    await loadAll();
  } catch {
    toast.show('Erro ao atualizar status', 'error');
  }
}

function formatCurrency(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('pt-BR');
}

function onSearchChange() {
  currentPageLocal.value = 1;
}
</script>

<template>
  <div>
    <div class="flex flex-wrap justify-between items-center gap-4 mb-6">
      <h2 class="text-2xl font-bold text-gray-900">Pedidos</h2>
      <button @click="showForm = !showForm" class="btn-primary">
        {{ showForm ? 'Cancelar' : '+ Novo Pedido' }}
      </button>
    </div>

    <div v-if="showForm" class="card mb-6">
      <h3 class="font-semibold mb-4">Novo Pedido</h3>
      <form @submit.prevent="createOrder" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Cliente</label>
          <select v-model="form.customerId" class="input" required>
            <option value="">Selecione...</option>
            <option v-for="c in customers" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Itens</label>
          <div v-for="(item, index) in form.items" :key="index" class="flex gap-3 mb-2">
            <select v-model="item.productId" class="input flex-1" required>
              <option value="">Produto...</option>
              <option v-for="p in products" :key="p.id" :value="p.id">
                {{ p.name }} — {{ formatCurrency(p.price) }} ({{ p.stock }} un.)
              </option>
            </select>
            <input v-model.number="item.quantity" type="number" min="1" class="input w-24" required />
            <button type="button" @click="removeItem(index)" class="text-red-500 px-2" v-if="form.items.length > 1">✕</button>
          </div>
          <button type="button" @click="addItem" class="text-sm text-brand-600 hover:text-brand-700">+ Adicionar item</button>
        </div>

        <button type="submit" class="btn-primary" :disabled="saving">
          {{ saving ? 'Salvando...' : 'Criar Pedido' }}
        </button>
      </form>
    </div>

    <div class="flex flex-wrap gap-3 mb-4">
      <input
        v-model="search"
        @input="onSearchChange"
        placeholder="Buscar por cliente..."
        class="input max-w-xs"
      />
      <select v-model="statusFilter" @change="onSearchChange" class="input max-w-xs">
        <option value="">Todos os status</option>
        <option v-for="(label, key) in statusLabels" :key="key" :value="key">{{ label }}</option>
      </select>
    </div>

    <div v-if="loading" class="text-gray-500">Carregando...</div>

    <div v-else-if="filteredOrders.length === 0" class="card text-gray-400 text-center py-12">
      Nenhum pedido encontrado
    </div>

    <template v-else>
      <div class="space-y-4">
        <div v-for="order in paginatedOrders" :key="order.id" class="card">
          <div class="flex flex-wrap justify-between items-start gap-3 mb-3">
            <div>
              <p class="font-semibold">{{ order.customer.name }}</p>
              <p class="text-xs text-gray-500">{{ order.customer.email }} · {{ formatDate(order.createdAt) }}</p>
            </div>
            <div class="text-right">
              <p class="font-bold text-brand-600">{{ formatCurrency(order.total) }}</p>
              <select
                :value="order.status"
                @change="updateStatus(order.id, ($event.target as HTMLSelectElement).value)"
                class="text-xs mt-1 border rounded px-2 py-1"
                :class="statusColors[order.status]"
              >
                <option v-for="(label, key) in statusLabels" :key="key" :value="key">{{ label }}</option>
              </select>
            </div>
          </div>
          <div class="text-sm text-gray-600">
            <span v-for="(item, i) in order.items" :key="i">
              {{ item.quantity }}x {{ item.product.name }}<span v-if="i < order.items.length - 1">, </span>
            </span>
          </div>
        </div>
      </div>

      <div v-if="totalPagesLocal > 1" class="flex justify-center gap-2 mt-6">
        <button
          @click="currentPageLocal--"
          :disabled="currentPageLocal <= 1"
          class="btn-secondary text-sm"
        >Anterior</button>
        <span class="px-4 py-2 text-sm text-gray-600">{{ currentPageLocal }} / {{ totalPagesLocal }}</span>
        <button
          @click="currentPageLocal++"
          :disabled="currentPageLocal >= totalPagesLocal"
          class="btn-secondary text-sm"
        >Próximo</button>
      </div>
    </template>
  </div>
</template>
