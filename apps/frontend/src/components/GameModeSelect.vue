<template>
  <div class="max-w-2xl mx-auto px-4 py-12">
    <div class="text-center mb-8">
      <h2 class="text-3xl font-bold text-gray-900 mb-2">Choose Your Game Mode</h2>
      <p class="text-gray-600">How would you like to pick a movie?</p>
    </div>

    <div class="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition-shadow cursor-pointer border-2 border-transparent hover:border-blue-500" @click="selectMode">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-2xl font-bold text-gray-900">Not This One!</h3>
        <span class="text-4xl">🎬</span>
      </div>
      <p class="text-gray-600 mb-4">
        Each player adds their movie picks in secret. Then, one by one, movies are revealed with a dramatic "Not This One!" until you reach the end.
      </p>
      <div class="flex items-center text-blue-600 font-medium">
        <span>Play this mode</span>
        <svg class="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
        </svg>
      </div>
    </div>
  </div>
</template>

<script setup>
const emit = defineEmits(['select'])

const selectMode = () => {
  emit('select', 'not_this_one')
}
</script>
