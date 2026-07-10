<script setup lang="ts">
import { RouterLink, RouterView, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();

function logout() {
  auth.logout();
  router.push({ name: 'login' });
}

const navItems = [
  { name: 'Dashboard', to: '/', icon: '📊' },
  { name: 'Produtos', to: '/products', icon: '📦' },
  { name: 'Pedidos', to: '/orders', icon: '🛒' },
  { name: 'Clientes', to: '/customers', icon: '👥' },
];
</script>

<template>
  <div class="min-h-screen flex">
    <aside class="w-64 bg-brand-900 text-white flex flex-col">
      <div class="p-6 border-b border-brand-700">
        <h1 class="text-xl font-bold">SalesFlow</h1>
        <p class="text-brand-100 text-sm mt-1">Gestão de Vendas</p>
      </div>

      <nav class="flex-1 p-4 space-y-1">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-brand-700 transition-colors"
          active-class="bg-brand-700"
        >
          <span>{{ item.icon }}</span>
          <span>{{ item.name }}</span>
        </RouterLink>
      </nav>

      <div class="p-4 border-t border-brand-700">
        <p class="text-sm text-brand-100 truncate">{{ auth.user?.name }}</p>
        <p class="text-xs text-brand-200 truncate">{{ auth.user?.email }}</p>
        <button @click="logout" class="mt-3 text-sm text-brand-200 hover:text-white transition-colors">
          Sair
        </button>
      </div>
    </aside>

    <main class="flex-1 p-8 overflow-auto">
      <RouterView />
    </main>
  </div>
</template>
