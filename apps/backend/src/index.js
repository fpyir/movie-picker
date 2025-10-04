import express from 'express'
import { createServer } from 'http'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import cors from 'cors'
import { PrismaClient } from '@prisma/client'
import { authenticate } from './middleware/auth.js'
import { setupWebSocket } from './websocket.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const app = express()
const server = createServer(app)
const prisma = new PrismaClient()
const PORT = process.env.PORT || 3001

setupWebSocket(server)

app.use(cors())
app.use(express.json())

app.post('/api/register', async (req, res) => {
  const { username, pin } = req.body

  if (!username || !pin) {
    return res.status(400).json({ error: 'Username and PIN are required' })
  }

  if (pin.length !== 4 || !/^\d{4}$/.test(pin)) {
    return res.status(400).json({ error: 'PIN must be a 4-digit number' })
  }

  try {
    const existingUser = await prisma.user.findUnique({
      where: { username }
    })

    if (existingUser) {
      if (existingUser.pin === pin) {
        return res.json({ message: 'Login successful', user: { username: existingUser.username } })
      } else {
        return res.status(401).json({ error: 'Invalid PIN for this username' })
      }
    }

    const user = await prisma.user.create({
      data: { username, pin }
    })

    res.status(201).json({ message: 'User registered successfully', user: { username: user.username } })
  } catch (error) {
    res.status(500).json({ error: 'Failed to register user' })
  }
})

app.post('/api/rooms/create', authenticate, async (req, res) => {
  try {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase()

    const room = await prisma.room.create({
      data: {
        code,
        creatorId: req.user.id,
        status: 'waiting'
      },
      include: {
        creator: true
      }
    })

    res.json({
      room: {
        code: room.code,
        creator: room.creator.username,
        status: room.status
      }
    })
  } catch (error) {
    res.status(500).json({ error: 'Failed to create room' })
  }
})

app.post('/api/rooms/join', authenticate, async (req, res) => {
  const { code } = req.body

  if (!code) {
    return res.status(400).json({ error: 'Room code is required' })
  }

  try {
    const room = await prisma.room.findUnique({
      where: { code },
      include: { creator: true, participant: true }
    })

    if (!room) {
      return res.status(404).json({ error: 'Room not found' })
    }

    if (room.participant) {
      return res.status(400).json({ error: 'Room is full' })
    }

    if (room.creatorId === req.user.id) {
      return res.status(400).json({ error: 'You are already the creator of this room' })
    }

    const updatedRoom = await prisma.room.update({
      where: { code },
      data: { participantId: req.user.id },
      include: { creator: true, participant: true }
    })

    res.json({
      room: {
        code: updatedRoom.code,
        creator: updatedRoom.creator.username,
        participant: updatedRoom.participant.username,
        status: updatedRoom.status
      }
    })
  } catch (error) {
    res.status(500).json({ error: 'Failed to join room' })
  }
})

app.get('/api/rooms/:code', authenticate, async (req, res) => {
  const { code } = req.params

  try {
    const room = await prisma.room.findUnique({
      where: { code },
      include: { creator: true, participant: true }
    })

    if (!room) {
      return res.status(404).json({ error: 'Room not found' })
    }

    res.json({
      room: {
        code: room.code,
        creator: room.creator.username,
        participant: room.participant?.username || null,
        status: room.status
      }
    })
  } catch (error) {
    res.status(500).json({ error: 'Failed to get room' })
  }
})

app.get('/api/health', authenticate, (req, res) => {
  res.json({ status: 'ok', user: req.user.username })
})

const frontendDistPath = join(__dirname, '../../frontend/dist')
app.use(express.static(frontendDistPath))

app.get('*', (req, res) => {
  res.sendFile(join(frontendDistPath, 'index.html'))
})

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
  console.log(`WebSocket server running on ws://localhost:${PORT}/ws`)
})
