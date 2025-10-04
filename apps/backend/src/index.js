import express from 'express'
import cors from 'cors'
import { PrismaClient } from '@prisma/client'
import { authenticate } from './middleware/auth.js'

const app = express()
const prisma = new PrismaClient()
const PORT = process.env.PORT || 3001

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

app.get('/api/health', authenticate, (req, res) => {
  res.json({ status: 'ok', user: req.user.username })
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
