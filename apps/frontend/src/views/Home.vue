<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <div class="text-center">
      <h2 class="text-4xl font-bold text-gray-900 mb-4">Welcome to Movie Picker</h2>
      <p class="text-xl text-gray-600 mb-8">Find the perfect movie to watch together</p>
      <div class="flex justify-center space-x-4">
        <router-link to="/movies" class="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition">
          Browse Movies
        </router-link>
        <router-link to="/picker" class="bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 transition">
          Pick a Movie
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
</script>
