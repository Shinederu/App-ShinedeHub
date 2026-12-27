<script setup lang="ts">
type Level = 1 | 2 | 3 | 4 | 5 | 6
withDefaults(defineProps<{ title: string; size?: Level; level?: Level }>(), { size: 1 })
const sizes = {
  1: 'text-3xl sm:text-4xl',
  2: 'text-2xl sm:text-3xl',
  3: 'text-xl sm:text-2xl',
  4: 'text-lg sm:text-xl',
  5: 'text-3xl sm:text-4xl',
  6: 'text-3xl sm:text-4xl',
}
</script>

<template>
  <div class="pt-2 pb-3">
    <component :is="'h' + (level ?? size)" :class="sizes[size]" class="font-extrabold tracking-tight text-[#f0f0f0]">{{ title }}</component>
  </div>
</template>
