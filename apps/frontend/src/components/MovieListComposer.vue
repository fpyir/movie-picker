<template>
  <div class="max-w-2xl mx-auto px-4 py-8">
    <div class="flex justify-between items-center mb-8">
      <div>
        <h2 class="text-2xl font-bold text-gray-900">Add Your Movies</h2>
        <p class="text-gray-600 text-sm mt-1">Your partner can't see these yet!</p>
      </div>
      <button
        @click="handleDone"
        :disabled="movies.length === 0 || isReady"
        :class="[
          'px-6 py-3 rounded-lg font-medium transition-all duration-300 flex items-center space-x-2',
          isReady
            ? 'bg-green-500 text-white cursor-not-allowed'
            : movies.length === 0
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700 hover:scale-105 active:scale-95'
        ]"
      >
        <span>{{ isReady ? 'Ready!' : 'Done' }}</span>
        <svg v-if="isReady" class="w-5 h-5 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
        </svg>
      </button>
    </div>

    <div class="space-y-4 mb-6">
      <div
        v-for="(movie, index) in movies"
        :key="index"
        class="bg-white rounded-lg shadow p-4 flex items-center justify-between animate-slide-in"
        :style="{ animationDelay: `${index * 50}ms` }"
      >
        <div class="flex items-center space-x-3 flex-1">
          <span class="text-2xl">🎬</span>
          <div class="flex-1">
            <p class="font-medium text-gray-900">{{ movie.title }}</p>
            <p v-if="movie.year" class="text-sm text-gray-500">{{ movie.year }}</p>
          </div>
        </div>
        <button
          v-if="!isReady"
          @click="removeMovie(index)"
          class="text-red-500 hover:text-red-700 transition-colors p-2 hover:bg-red-50 rounded"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>

    <div v-if="!isReady" class="bg-white rounded-lg shadow p-6">
      <form @submit.prevent="addMovie" class="space-y-4">
        <div>
          <label for="movieTitle" class="block text-sm font-medium text-gray-700 mb-2">
            Movie Title *
          </label>
          <input
            id="movieTitle"
            v-model="newMovie.title"
            type="text"
            required
            class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter movie title"
          />
        </div>
        <div>
          <label for="movieYear" class="block text-sm font-medium text-gray-700 mb-2">
            Year (optional)
          </label>
          <input
            id="movieYear"
            v-model.number="newMovie.year"
            type="number"
            min="1900"
            :max="new Date().getFullYear() + 5"
            class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., 2023"
          />
        </div>
        <button
          type="submit"
          class="w-full bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 transition-all hover:scale-105 active:scale-95"
        >
          Add Movie
        </button>
      </form>
    </div>

    <div v-else class="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
      <div class="text-blue-600 mb-2">
        <svg class="w-12 h-12 mx-auto animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <p class="text-blue-800 font-medium">Waiting for your partner to finish...</p>
      <p class="text-blue-600 text-sm mt-1">{{ partnerReady ? "They're ready too! Starting soon..." : "They're still adding movies" }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  partnerReady: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['add-movie', 'ready'])

const movies = ref([])
const newMovie = ref({ title: '', year: null })
const isReady = ref(false)

const addMovie = () => {
  if (newMovie.value.title.trim()) {
    const movie = {
      title: newMovie.value.title.trim(),
      year: newMovie.value.year || null
    }
    movies.value.push(movie)
    emit('add-movie', movie)
    newMovie.value = { title: '', year: null }
  }
}

const removeMovie = (index) => {
  movies.value.splice(index, 1)
}

const handleDone = () => {
  if (movies.value.length > 0 && !isReady.value) {
    isReady.value = true
    emit('ready')
  }
}
</script>

<style scoped>
@keyframes slide-in {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.animate-slide-in {
  animation: slide-in 0.3s ease-out forwards;
}
</style>
