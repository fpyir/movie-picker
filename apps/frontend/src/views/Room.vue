<template>
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <div v-if="!currentRoom" class="space-y-8">
      <div class="bg-white rounded-lg shadow p-8">
        <h2 class="text-2xl font-bold text-gray-900 mb-6">Create a Room</h2>
        <p class="text-gray-600 mb-4">Start a new room and share the code with your partner</p>
        <button
          @click="createRoom"
          :disabled="loading"
          class="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50"
        >
          {{ loading ? 'Creating...' : 'Create Room' }}
        </button>
      </div>

      <div class="bg-white rounded-lg shadow p-8">
        <h2 class="text-2xl font-bold text-gray-900 mb-6">Join a Room</h2>
        <form @submit.prevent="joinRoom" class="space-y-4">
          <div>
            <label for="roomCode" class="block text-sm font-medium text-gray-700 mb-2">
              Room Code
            </label>
            <input
              id="roomCode"
              v-model="roomCode"
              type="text"
              required
              maxlength="6"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase"
              placeholder="Enter 6-character code"
              @input="roomCode = roomCode.toUpperCase()"
            />
          </div>
          <div v-if="error" class="text-red-600 text-sm">
            {{ error }}
          </div>
          <button
            type="submit"
            :disabled="loading || roomCode.length !== 6"
            class="bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50"
          >
            {{ loading ? 'Joining...' : 'Join Room' }}
          </button>
        </form>
      </div>
    </div>

    <div v-else class="bg-white rounded-lg shadow p-8">
      <div class="text-center mb-8">
        <h2 class="text-3xl font-bold text-gray-900 mb-2">Room Code</h2>
        <div class="text-5xl font-mono font-bold text-blue-600 mb-4">
          {{ currentRoom.code }}
        </div>
        <p class="text-gray-600">Share this code with your partner</p>
      </div>

      <div class="space-y-4 mb-8">
        <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
              {{ currentRoom.creator.charAt(0).toUpperCase() }}
            </div>
            <div>
              <p class="font-medium text-gray-900">{{ currentRoom.creator }}</p>
              <p class="text-sm text-gray-600">Creator</p>
            </div>
          </div>
          <div class="w-3 h-3 bg-green-500 rounded-full"></div>
        </div>

        <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div class="flex items-center space-x-3">
            <div v-if="currentRoom.participant" class="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center text-white font-bold">
              {{ currentRoom.participant.charAt(0).toUpperCase() }}
            </div>
            <div v-else class="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center text-white">
              ?
            </div>
            <div>
              <p class="font-medium text-gray-900">{{ currentRoom.participant || 'Waiting...' }}</p>
              <p class="text-sm text-gray-600">Participant</p>
            </div>
          </div>
          <div v-if="currentRoom.participant" class="w-3 h-3 bg-green-500 rounded-full"></div>
          <div v-else class="w-3 h-3 bg-gray-300 rounded-full animate-pulse"></div>
        </div>
      </div>

      <div v-if="currentRoom.status === 'waiting' && currentRoom.participant" class="flex space-x-4">
        <button
          @click="startRoom"
          :disabled="loading"
          class="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50"
        >
          {{ loading ? 'Starting...' : 'Start Picking!' }}
        </button>
      </div>

      <div v-else-if="currentRoom.status === 'active'" class="text-center">
        <div class="bg-green-50 border border-green-200 rounded-lg p-6">
          <p class="text-green-800 text-lg font-medium">Room is active! 🎬</p>
        </div>
      </div>

      <div v-else class="text-center text-gray-600">
        <p>Waiting for participant to join...</p>
      </div>

      <button
        @click="leaveRoom"
        class="mt-6 w-full text-gray-600 hover:text-gray-900 px-6 py-3 rounded-lg font-medium border border-gray-300 hover:border-gray-400 transition"
      >
        Leave Room
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { api } from '../services/api'
import { wsService } from '../services/websocket'

const currentRoom = ref(null)
const roomCode = ref('')
const loading = ref(false)
const error = ref('')

const createRoom = async () => {
  loading.value = true
  error.value = ''

  try {
    const response = await api.createRoom()
    currentRoom.value = response.room
    await connectWebSocket()
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

const joinRoom = async () => {
  loading.value = true
  error.value = ''

  try {
    const response = await api.joinRoom(roomCode.value)
    currentRoom.value = response.room
    await connectWebSocket()
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

const startRoom = async () => {
  loading.value = true

  try {
    wsService.startRoom(currentRoom.value.code)
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

const leaveRoom = () => {
  currentRoom.value = null
  roomCode.value = ''
  wsService.disconnect()
}

const connectWebSocket = async () => {
  try {
    await wsService.connect()
    wsService.joinRoom(currentRoom.value.code)
  } catch (err) {
    console.error('Failed to connect to WebSocket:', err)
  }
}

const handleRoomUpdate = (data) => {
  if (data.room && data.room.code === currentRoom.value?.code) {
    currentRoom.value = data.room
  }
}

const handleRoomStarted = (data) => {
  if (currentRoom.value) {
    currentRoom.value.status = 'active'
  }
}

onMounted(() => {
  wsService.on('room_update', handleRoomUpdate)
  wsService.on('room_started', handleRoomStarted)
})

onUnmounted(() => {
  wsService.off('room_update', handleRoomUpdate)
  wsService.off('room_started', handleRoomStarted)
  wsService.disconnect()
})
</script>
