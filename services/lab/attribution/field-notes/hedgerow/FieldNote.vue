<script setup>
defineProps({
  label: { type: String, required: true },
  hint: { type: String, required: true },
  name: { type: String, required: true }
})
</script>

<template>
  <div class="record-field">
    <label for="record-field">{{ label }}</label>
    <p class="record-hint" id="record-hint">{{ hint }}</p>
    <input id="record-field" :name="name" type="text" aria-describedby="record-hint">
  </div>
</template>
