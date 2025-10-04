<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div class="text-center mb-16">
        <h1 class="text-6xl font-bold text-gray-900 mb-4">🎬 Movie Picker</h1>
        <p class="text-2xl text-gray-600 mb-2">Find the perfect movie to watch together</p>
        <p class="text-gray-500">Create a room or join your partner's room to get started</p>
      </div>

      <div class="grid md:grid-cols-2 gap-6 mb-8">
        <div class="bg-white rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-shadow">
          <div class="text-center mb-6">
            <div class="text-6xl mb-4">🎭</div>
            <h2 class="text-2xl font-bold text-gray-900 mb-2">Create a Room</h2>
            <p class="text-gray-600">Start a new room and invite your partner</p>
          </div>
          <router-link
            to="/room"
            class="block w-full bg-blue-600 text-white px-6 py-4 rounded-lg font-medium hover:bg-blue-700 transition-all hover:scale-105 active:scale-95 text-center"
          >
            Create New Room
          </router-link>
        </div>

        <div class="bg-white rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-shadow">
          <div class="text-center mb-6">
            <div class="text-6xl mb-4">🎟️</div>
            <h2 class="text-2xl font-bold text-gray-900 mb-2">Join a Room</h2>
            <p class="text-gray-600">Enter your partner's room code</p>
          </div>
          <router-link
            to="/room"
            class="block w-full bg-green-600 text-white px-6 py-4 rounded-lg font-medium hover:bg-green-700 transition-all hover:scale-105 active:scale-95 text-center"
          >
            Join Existing Room
          </router-link>
        </div>
      </div>

      <div class="bg-white/80 backdrop-blur rounded-xl p-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4 text-center">How It Works</h3>
        <div class="grid md:grid-cols-3 gap-4 text-center">
          <div class="p-4">
            <div class="text-3xl mb-2">1️⃣</div>
            <p class="text-sm text-gray-600">Create or join a room with your partner</p>
          </div>
          <div class="p-4">
            <div class="text-3xl mb-2">2️⃣</div>
            <p class="text-sm text-gray-600">Choose a game mode and add your movie picks</p>
          </div>
          <div class="p-4">
            <div class="text-3xl mb-2">3️⃣</div>
            <p class="text-sm text-gray-600">Reveal movies together and pick what to watch!</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
</script>
