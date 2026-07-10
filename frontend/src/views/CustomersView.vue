<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { api } from '@/services/api';
import { useToast } from '@/composables/useToast';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  _count: { orders: number };
}

const toast = useToast();
const customers = ref<Customer[]>([]);
const loading = ref(true);
const showForm = ref(false);
const saving = ref(false);
const search = ref('');
const form = ref({ name: '', email: '', phone: '', company: '' });

const pageSize = 8;
const currentPage = ref(1);

const filtered = computed(() => {
  const q = search.value.toLowerCase().trim();
  if (!q) return customers.value;
  return customers.value.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      (c.company?.toLowerCase().includes(q) ?? false)
  );
});

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize)));
const paginated = computed(() => {
  const start = (currentPage.value - 1) * pageSize;
  return filtered.value.slice(start, start + pageSize);
});

onMounted(loadCustomers);

async function loadCustomers() {
  loading.value = true;
  try {
    customers.value = await api.get<Customer[]>('/api/customers');
  } catch {
    toast.show('Erro ao carregar clientes', 'error');
  } finally {
    loading.value = false;
  }
}

async function createCustomer() {
  saving.value = true;
  try {
    await api.post('/api/customers', form.value);
    toast.show('Cliente criado com sucesso', 'success');
    showForm.value = false;
    form.value = { name: '', email: '', phone: '', company: '' };
    await loadCustomers();
  } catch (e: any) {
    toast.show(e.message || 'Erro ao criar cliente', 'error');
  } finally {
    saving.value = false;
  }
}

async function deleteCustomer(id: string) {
  if (!confirm('Excluir este cliente?')) return;
  try {
    await api.delete(`/api/customers/${id}`);
    toast.show('Cliente excluído', 'success');
    await loadCustomers();
  } catch {
    toast.show('Erro ao excluir cliente', 'error');
  }
}
</script>

<template>
  <div>
    <div class="flex flex-wrap justify-between items-center gap-4 mb-6">
      <h2 class="text-2xl font-bold text-gray-900">Clientes</h2>
      <button @click="showForm = !showForm" class="btn-primary">
        {{ showForm ? 'Cancelar' : '+ Novo Cliente' }}
      </button>
    </div>

    <div v-if="showForm" class="card mb-6">
      <h3 class="font-semibold mb-4">Novo Cliente</h3>
      <form @submit.prevent="createCustomer" class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input v-model="form.name" placeholder="Nome" class="input" required />
        <input v-model="form.email" type="email" placeholder="E-mail" class="input" required />
        <input v-model="form.phone" placeholder="Telefone" class="input" />
        <input v-model="form.company" placeholder="Empresa" class="input" />
        <button type="submit" class="btn-primary md:col-span-2" :disabled="saving">
          {{ saving ? 'Salvando...' : 'Salvar' }}
        </button>
      </form>
    </div>

    <input
      v-model="search"
      @input="currentPage = 1"
      placeholder="Buscar por nome, e-mail ou empresa..."
      class="input max-w-md mb-4"
    />

    <div v-if="loading" class="text-gray-500">Carregando...</div>

    <div v-else class="card overflow-x-auto">
      <table class="w-full text-sm">
        <thead>
          <tr class="text-left text-gray-500 border-b">
            <th class="pb-3 font-medium">Cliente</th>
            <th class="pb-3 font-medium">Empresa</th>
            <th class="pb-3 font-medium">Telefone</th>
            <th class="pb-3 font-medium">Pedidos</th>
            <th class="pb-3 font-medium"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="paginated.length === 0">
            <td colspan="5" class="py-8 text-center text-gray-400">Nenhum cliente encontrado</td>
          </tr>
          <tr v-for="customer in paginated" :key="customer.id" class="border-b last:border-0">
            <td class="py-3">
              <p class="font-medium">{{ customer.name }}</p>
              <p class="text-xs text-gray-400">{{ customer.email }}</p>
            </td>
            <td class="py-3 text-gray-500">{{ customer.company || '—' }}</td>
            <td class="py-3 text-gray-500">{{ customer.phone || '—' }}</td>
            <td class="py-3">{{ customer._count.orders }}</td>
            <td class="py-3">
              <button @click="deleteCustomer(customer.id)" class="text-red-500 hover:text-red-700 text-xs">Excluir</button>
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
