import { computed, ref, type Ref } from 'vue';

export function useFilter<T extends Record<string, unknown>>(
  items: Ref<T[]>,
  searchFields: (keyof T)[],
  search: Ref<string>,
  pageSize = 10
) {
  const currentPage = ref(1);

  const filtered = computed(() => {
    const q = search.value.toLowerCase().trim();
    if (!q) return items.value;
    return items.value.filter((item) =>
      searchFields.some((field) => {
        const val = item[field];
        return val != null && String(val).toLowerCase().includes(q);
      })
    );
  });

  const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize)));

  const paginated = computed(() => {
    const page = Math.min(currentPage.value, totalPages.value);
    const start = (page - 1) * pageSize;
    return filtered.value.slice(start, start + pageSize);
  });

  function resetPage() {
    currentPage.value = 1;
  }

  return { filtered, paginated, currentPage, totalPages, resetPage };
}
