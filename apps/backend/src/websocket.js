import { WebSocketServer } from 'ws'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
const rooms = new Map()

export function setupWebSocket(server) {
  const wss = new WebSocketServer({ server, path: '/ws' })

  wss.on('connection', (ws, req) => {
    console.log('New WebSocket connection')

    ws.on('message', async (message) => {
      try {
        const data = JSON.parse(message.toString())
        await handleMessage(ws, data, wss)
      } catch (error) {
        console.error('WebSocket message error:', error)
        ws.send(JSON.stringify({ type: 'error', error: 'Invalid message format' }))
      }
    })

    ws.on('close', () => {
      handleDisconnect(ws)
    })

    ws.isAlive = true
    ws.on('pong', () => {
      ws.isAlive = true
    })
  })

  const interval = setInterval(() => {
    wss.clients.forEach((ws) => {
      if (!ws.isAlive) return ws.terminate()
      ws.isAlive = false
      ws.ping()
    })
  }, 30000)

  wss.on('close', () => {
    clearInterval(interval)
  })

  return wss
}

async function handleMessage(ws, data, wss) {
  const { type, roomCode, username, pin } = data

  switch (type) {
    case 'auth':
      await handleAuth(ws, username, pin)
      break

    case 'join_room':
      await handleJoinRoom(ws, roomCode, username, wss)
      break

    case 'start_room':
      await handleStartRoom(ws, roomCode, wss)
      break

    default:
      ws.send(JSON.stringify({ type: 'error', error: 'Unknown message type' }))
  }
}

async function handleAuth(ws, username, pin) {
  try {
    const user = await prisma.user.findUnique({ where: { username } })

    if (!user || user.pin !== pin) {
      ws.send(JSON.stringify({ type: 'auth_failed', error: 'Invalid credentials' }))
      return
    }

    ws.userId = user.id
    ws.username = user.username
    ws.send(JSON.stringify({ type: 'auth_success', username: user.username }))
  } catch (error) {
    ws.send(JSON.stringify({ type: 'error', error: 'Authentication failed' }))
  }
}

async function handleJoinRoom(ws, roomCode, username, wss) {
  try {
    const room = await prisma.room.findUnique({
      where: { code: roomCode },
      include: { creator: true, participant: true }
    })

    if (!room) {
      ws.send(JSON.stringify({ type: 'error', error: 'Room not found' }))
      return
    }

    ws.roomCode = roomCode

    if (!rooms.has(roomCode)) {
      rooms.set(roomCode, new Set())
    }
    rooms.get(roomCode).add(ws)

    broadcastToRoom(roomCode, {
      type: 'room_update',
      room: {
        code: room.code,
        creator: room.creator.username,
        participant: room.participant?.username || null,
        status: room.status
      }
    }, wss)
  } catch (error) {
    ws.send(JSON.stringify({ type: 'error', error: 'Failed to join room' }))
  }
}

async function handleStartRoom(ws, roomCode, wss) {
  try {
    const room = await prisma.room.findUnique({
      where: { code: roomCode },
      include: { creator: true, participant: true }
    })

    if (!room) {
      ws.send(JSON.stringify({ type: 'error', error: 'Room not found' }))
      return
    }

    if (!room.participant) {
      ws.send(JSON.stringify({ type: 'error', error: 'Waiting for participant to join' }))
      return
    }

    await prisma.room.update({
      where: { code: roomCode },
      data: { status: 'active' }
    })

    broadcastToRoom(roomCode, {
      type: 'room_started',
      message: 'Room has started!'
    }, wss)
  } catch (error) {
    ws.send(JSON.stringify({ type: 'error', error: 'Failed to start room' }))
  }
}

function handleDisconnect(ws) {
  if (ws.roomCode && rooms.has(ws.roomCode)) {
    rooms.get(ws.roomCode).delete(ws)
    if (rooms.get(ws.roomCode).size === 0) {
      rooms.delete(ws.roomCode)
    }
  }
}

function broadcastToRoom(roomCode, message, wss) {
  const roomClients = rooms.get(roomCode)
  if (!roomClients) return

  const messageStr = JSON.stringify(message)
  roomClients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(messageStr)
    }
  })
}
