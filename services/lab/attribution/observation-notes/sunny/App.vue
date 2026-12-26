<script setup>
import { ref } from 'vue'

const items = ref([
  { id: 'heron', label: 'Grey heron', note: 'Standing on the north bank.' },
  { id: 'mallard', label: 'Mallard', note: 'Two beside the reeds.' },
  { id: 'coot', label: 'Coot', note: 'One near the jetty.' }
])

function removeItem (id) {
  items.value = items.value.filter((item) => item.id !== id)
}
</script>

<template>
  <div>
    <h2 id="observation-heading" tabindex="-1">Current observations</h2>
    <div
      v-for="item in items"
      :key="`${item.id}-${item.note}`"
      class="observation-row"
    >
      <label :for="`note-${item.id}`">Note for {{ item.label }}</label>
      <input
        :id="`note-${item.id}`"
        :name="`note-${item.id}`"
        type="text"
        v-model="item.note"
      >
      <button :id="`remove-${item.id}`" type="button" @click="removeItem(item.id)">
        Remove {{ item.label }}
      </button>
    </div>
  </div>
</template>
