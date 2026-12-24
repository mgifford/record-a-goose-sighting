<script setup>
import FieldNote from './FieldNote.vue'
</script>

<template>
  <form>
    <FieldNote
      label="Species"
      hint="Use the common name for the bird you saw."
      name="species"
    />
    <FieldNote
      label="Location"
      hint="Name the part of the hedgerow where it was seen."
      name="location"
    />
  </form>
</template>
