import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function authenticate(req, res, next) {
  const username = req.headers['x-username']
  const pin = req.headers['x-pin']

  if (!username || !pin) {
    return res.status(401).json({ error: 'Missing credentials' })
  }

  try {
    const user = await prisma.user.findUnique({
      where: { username }
    })

    if (!user || user.pin !== pin) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    req.user = user
    next()
  } catch (error) {
    res.status(500).json({ error: 'Authentication failed' })
  }
}
