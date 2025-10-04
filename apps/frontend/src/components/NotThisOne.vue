<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 relative overflow-hidden">
    <div class="absolute inset-0 opacity-20">
      <div class="absolute top-20 left-20 w-32 h-32 bg-pink-500 rounded-full blur-3xl animate-float"></div>
      <div class="absolute bottom-20 right-20 w-40 h-40 bg-blue-500 rounded-full blur-3xl animate-float-delayed"></div>
      <div class="absolute top-1/2 left-1/2 w-36 h-36 bg-purple-500 rounded-full blur-3xl animate-float-slow"></div>
    </div>

    <div class="relative z-10 max-w-4xl w-full px-4">
      <div v-if="!gameCompleted" class="text-center">
        <div class="mb-8">
          <div
            :key="currentMovie.title"
            class="inline-block animate-bounce-in"
          >
            <h1 class="text-6xl md:text-8xl font-bold text-white mb-4 drop-shadow-2xl animate-pulse-glow">
              Not This One!
            </h1>
          </div>
        </div>

        <div
          :key="`movie-${currentMovie.title}`"
          class="bg-white/10 backdrop-blur-md rounded-3xl p-12 mb-8 border border-white/20 shadow-2xl animate-scale-in"
        >
          <div class="text-center space-y-4">
            <div class="text-8xl mb-6 animate-spin-slow">🎬</div>
            <h2 class="text-5xl md:text-6xl font-bold text-white mb-2 animate-slide-up">
              {{ currentMovie.title }}
            </h2>
            <p v-if="currentMovie.year" class="text-3xl text-blue-200 animate-slide-up animation-delay-100">
              {{ currentMovie.year }}
            </p>
          </div>
        </div>

        <div class="flex justify-center space-x-4">
          <button
            @click="handleNext"
            :disabled="hasClickedNext"
            :class="[
              'px-8 py-4 rounded-xl font-bold text-xl transition-all duration-300 flex items-center space-x-3',
              hasClickedNext
                ? 'bg-green-500 text-white cursor-wait scale-95'
                : 'bg-white text-purple-900 hover:bg-purple-100 hover:scale-110 active:scale-95 shadow-lg hover:shadow-xl'
            ]"
          >
            <span>{{ hasClickedNext ? 'Waiting for partner...' : 'Next' }}</span>
            <svg
              v-if="hasClickedNext"
              class="w-6 h-6 animate-spin"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <svg
              v-else
              class="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
        </div>

        <div class="mt-8 flex justify-center items-center space-x-2">
          <div
            v-for="n in totalMovies"
            :key="n"
            :class="[
              'w-3 h-3 rounded-full transition-all duration-300',
              n <= (totalMovies - moviesRemaining)
                ? 'bg-white scale-125'
                : 'bg-white/30 scale-100'
            ]"
          ></div>
        </div>
      </div>

      <div v-else class="text-center animate-scale-in">
        <div class="mb-8">
          <h1 class="text-7xl md:text-9xl font-bold text-white mb-4 drop-shadow-2xl animate-bounce-in">
            All Done! 🎉
          </h1>
        </div>

        <div class="bg-white/10 backdrop-blur-md rounded-3xl p-12 border border-white/20 shadow-2xl">
          <p class="text-3xl text-white mb-8">
            You've gone through all the movies!
          </p>
          <p class="text-xl text-blue-200">
            Time to pick what you actually want to watch 😄
          </p>
        </div>

        <button
          @click="$emit('restart')"
          class="mt-8 px-8 py-4 bg-white text-purple-900 rounded-xl font-bold text-xl hover:bg-purple-100 hover:scale-110 active:scale-95 transition-all shadow-lg"
        >
          Back to Room
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  currentMovie: {
    type: Object,
    required: true
  },
  moviesRemaining: {
    type: Number,
    required: true
  },
  totalMovies: {
    type: Number,
    required: true
  },
  gameCompleted: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['next', 'restart'])

const hasClickedNext = ref(false)

watch(() => props.currentMovie, () => {
  hasClickedNext.value = false
})

const handleNext = () => {
  if (!hasClickedNext.value) {
    hasClickedNext.value = true
    emit('next')
  }
}
</script>

<style scoped>
@keyframes float {
  0%, 100% {
    transform: translateY(0) translateX(0);
  }
  50% {
    transform: translateY(-20px) translateX(10px);
  }
}

@keyframes float-delayed {
  0%, 100% {
    transform: translateY(0) translateX(0);
  }
  50% {
    transform: translateY(20px) translateX(-10px);
  }
}

@keyframes float-slow {
  0%, 100% {
    transform: translateY(0) translateX(0) scale(1);
  }
  50% {
    transform: translateY(-30px) translateX(15px) scale(1.1);
  }
}

@keyframes bounce-in {
  0% {
    opacity: 0;
    transform: scale(0.3);
  }
  50% {
    opacity: 1;
    transform: scale(1.05);
  }
  70% {
    transform: scale(0.9);
  }
  100% {
    transform: scale(1);
  }
}

@keyframes scale-in {
  0% {
    opacity: 0;
    transform: scale(0.8);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes slide-up {
  0% {
    opacity: 0;
    transform: translateY(30px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes pulse-glow {
  0%, 100% {
    text-shadow: 0 0 20px rgba(255, 255, 255, 0.5),
                 0 0 30px rgba(139, 92, 246, 0.5),
                 0 0 40px rgba(139, 92, 246, 0.3);
  }
  50% {
    text-shadow: 0 0 30px rgba(255, 255, 255, 0.8),
                 0 0 50px rgba(139, 92, 246, 0.8),
                 0 0 60px rgba(139, 92, 246, 0.5);
  }
}

@keyframes spin-slow {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.animate-float {
  animation: float 6s ease-in-out infinite;
}

.animate-float-delayed {
  animation: float-delayed 8s ease-in-out infinite;
}

.animate-float-slow {
  animation: float-slow 10s ease-in-out infinite;
}

.animate-bounce-in {
  animation: bounce-in 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

.animate-scale-in {
  animation: scale-in 0.5s ease-out;
}

.animate-slide-up {
  animation: slide-up 0.5s ease-out;
}

.animation-delay-100 {
  animation-delay: 100ms;
}

.animate-pulse-glow {
  animation: pulse-glow 2s ease-in-out infinite;
}

.animate-spin-slow {
  animation: spin-slow 20s linear infinite;
}
</style>
