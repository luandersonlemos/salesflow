<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { api } from '@/services/api';
import { useToast } from '@/composables/useToast';

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  sku: string;
}

const toast = useToast();
const products = ref<Product[]>([]);
const loading = ref(true);
const showForm = ref(false);
const saving = ref(false);
const search = ref('');
const form = ref({ name: '', description: '', price: 0, stock: 0, sku: '' });

const pageSize = 8;
const currentPage = ref(1);

const filtered = computed(() => {
  const q = search.value.toLowerCase().trim();
  if (!q) return products.value;
  return products.value.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      (p.description?.toLowerCase().includes(q) ?? false)
  );
});

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize)));
const paginated = computed(() => {
  const start = (currentPage.value - 1) * pageSize;
  return filtered.value.slice(start, start + pageSize);
});

onMounted(loadProducts);

async function loadProducts() {
  loading.value = true;
  try {
    products.value = await api.get<Product[]>('/api/products');
  } catch {
    toast.show('Erro ao carregar produtos', 'error');
  } finally {
    loading.value = false;
  }
}

async function createProduct() {
  saving.value = true;
  try {
    await api.post('/api/products', form.value);
    toast.show('Produto criado com sucesso', 'success');
    showForm.value = false;
    form.value = { name: '', description: '', price: 0, stock: 0, sku: '' };
    await loadProducts();
  } catch (e: any) {
    toast.show(e.message || 'Erro ao criar produto', 'error');
  } finally {
    saving.value = false;
  }
}

async function deleteProduct(id: string) {
  if (!confirm('Excluir este produto?')) return;
  try {
    await api.delete(`/api/products/${id}`);
    toast.show('Produto excluído', 'success');
    await loadProducts();
  } catch {
    toast.show('Erro ao excluir produto', 'error');
  }
}

function formatCurrency(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
</script>

<template>
  <div>
    <div class="flex flex-wrap justify-between items-center gap-4 mb-6">
      <h2 class="text-2xl font-bold text-gray-900">Produtos</h2>
      <button @click="showForm = !showForm" class="btn-primary">
        {{ showForm ? 'Cancelar' : '+ Novo Produto' }}
      </button>
    </div>

    <div v-if="showForm" class="card mb-6">
      <h3 class="font-semibold mb-4">Novo Produto</h3>
      <form @submit.prevent="createProduct" class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input v-model="form.name" placeholder="Nome" class="input" required />
        <input v-model="form.sku" placeholder="SKU" class="input" required />
        <input v-model.number="form.price" type="number" step="0.01" placeholder="Preço" class="input" required />
        <input v-model.number="form.stock" type="number" placeholder="Estoque" class="input" required />
        <input v-model="form.description" placeholder="Descrição" class="input md:col-span-2" />
        <button type="submit" class="btn-primary md:col-span-2" :disabled="saving">
          {{ saving ? 'Salvando...' : 'Salvar' }}
        </button>
      </form>
    </div>

    <input
      v-model="search"
      @input="currentPage = 1"
      placeholder="Buscar por nome, SKU ou descrição..."
      class="input max-w-md mb-4"
    />

    <div v-if="loading" class="text-gray-500">Carregando...</div>

    <div v-else class="card overflow-x-auto">
      <table class="w-full text-sm">
        <thead>
          <tr class="text-left text-gray-500 border-b">
            <th class="pb-3 font-medium">Produto</th>
            <th class="pb-3 font-medium">SKU</th>
            <th class="pb-3 font-medium">Preço</th>
            <th class="pb-3 font-medium">Estoque</th>
            <th class="pb-3 font-medium"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="paginated.length === 0">
            <td colspan="5" class="py-8 text-center text-gray-400">Nenhum produto encontrado</td>
          </tr>
          <tr v-for="product in paginated" :key="product.id" class="border-b last:border-0">
            <td class="py-3">
              <p class="font-medium">{{ product.name }}</p>
              <p class="text-xs text-gray-400">{{ product.description }}</p>
            </td>
            <td class="py-3 text-gray-500">{{ product.sku }}</td>
            <td class="py-3">{{ formatCurrency(product.price) }}</td>
            <td class="py-3">
              <span :class="product.stock <= 10 ? 'text-red-500 font-medium' : ''">{{ product.stock }}</span>
            </td>
            <td class="py-3">
              <button @click="deleteProduct(product.id)" class="text-red-500 hover:text-red-700 text-xs">Excluir</button>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="totalPages > 1" class="flex justify-center gap-2 mt-4 pb-2">
        <button @click="currentPage--" :disabled="currentPage <= 1" class="btn-secondary text-sm">Anterior</button>
        <span class="px-4 py-2 text-sm text-gray-600">{{ currentPage }} / {{ totalPages }}</span>
        <button @click="currentPage++" :disabled="currentPage >= totalPages" class="btn-secondary text-sm">Próximo</button>
      </div>
    </div>
  </div>
</template>
