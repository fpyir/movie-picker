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

    case 'select_game_mode':
      await handleSelectGameMode(ws, data, wss)
      break

    case 'add_movie':
      await handleAddMovie(ws, data, wss)
      break

    case 'player_ready':
      await handlePlayerReady(ws, data, wss)
      break

    case 'click_next':
      await handleClickNext(ws, data, wss)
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

async function handleSelectGameMode(ws, data, wss) {
  try {
    const { roomCode, gameMode } = data

    const room = await prisma.room.findUnique({
      where: { code: roomCode },
      include: { creator: true }
    })

    if (!room) {
      ws.send(JSON.stringify({ type: 'error', error: 'Room not found' }))
      return
    }

    if (room.creatorId !== ws.userId) {
      ws.send(JSON.stringify({ type: 'error', error: 'Only creator can select game mode' }))
      return
    }

    await prisma.room.update({
      where: { code: roomCode },
      data: { gameMode }
    })

    const gameSession = await prisma.gameSession.create({
      data: {
        roomId: room.id,
        status: 'composing'
      }
    })

    await prisma.playerMovieList.createMany({
      data: [
        { gameSessionId: gameSession.id, userId: room.creatorId },
        { gameSessionId: gameSession.id, userId: room.participantId }
      ]
    })

    await prisma.playerState.createMany({
      data: [
        { gameSessionId: gameSession.id, userId: room.creatorId },
        { gameSessionId: gameSession.id, userId: room.participantId }
      ]
    })

    broadcastToRoom(roomCode, {
      type: 'game_mode_selected',
      gameMode,
      gameSessionId: gameSession.id
    }, wss)
  } catch (error) {
    console.error('Select game mode error:', error)
    ws.send(JSON.stringify({ type: 'error', error: 'Failed to select game mode' }))
  }
}

async function handleAddMovie(ws, data, wss) {
  try {
    const { gameSessionId, title, year } = data

    const playerList = await prisma.playerMovieList.findUnique({
      where: {
        gameSessionId_userId: {
          gameSessionId,
          userId: ws.userId
        }
      }
    })

    if (!playerList) {
      ws.send(JSON.stringify({ type: 'error', error: 'Player list not found' }))
      return
    }

    if (playerList.isReady) {
      ws.send(JSON.stringify({ type: 'error', error: 'Cannot add movies after being ready' }))
      return
    }

    await prisma.movieEntry.create({
      data: {
        playerListId: playerList.id,
        title,
        year: year || null
      }
    })

    ws.send(JSON.stringify({
      type: 'movie_added',
      title,
      year
    }))
  } catch (error) {
    console.error('Add movie error:', error)
    ws.send(JSON.stringify({ type: 'error', error: 'Failed to add movie' }))
  }
}

async function handlePlayerReady(ws, data, wss) {
  try {
    const { gameSessionId, roomCode } = data

    await prisma.playerMovieList.update({
      where: {
        gameSessionId_userId: {
          gameSessionId,
          userId: ws.userId
        }
      },
      data: { isReady: true }
    })

    const allLists = await prisma.playerMovieList.findMany({
      where: { gameSessionId },
      include: { movies: true }
    })

    const allReady = allLists.every(list => list.isReady)

    broadcastToRoom(roomCode, {
      type: 'player_ready_status',
      userId: ws.userId,
      allReady
    }, wss)

    if (allReady) {
      const allMovies = allLists.flatMap(list => list.movies)
      const shuffled = allMovies.sort(() => Math.random() - 0.5)

      await prisma.sessionMovie.createMany({
        data: shuffled.map((movie, index) => ({
          gameSessionId,
          title: movie.title,
          year: movie.year,
          position: index
        }))
      })

      const sessionMovies = await prisma.sessionMovie.findMany({
        where: { gameSessionId },
        orderBy: { position: 'asc' }
      })

      const firstMovie = sessionMovies[0]
      await prisma.gameSession.update({
        where: { id: gameSessionId },
        data: {
          status: 'playing',
          currentMovieId: firstMovie.id
        }
      })

      broadcastToRoom(roomCode, {
        type: 'game_started',
        currentMovie: {
          title: firstMovie.title,
          year: firstMovie.year
        },
        totalMovies: shuffled.length
      }, wss)
    }
  } catch (error) {
    console.error('Player ready error:', error)
    ws.send(JSON.stringify({ type: 'error', error: 'Failed to mark ready' }))
  }
}

async function handleClickNext(ws, data, wss) {
  try {
    const { gameSessionId, roomCode } = data

    await prisma.playerState.update({
      where: {
        gameSessionId_userId: {
          gameSessionId,
          userId: ws.userId
        }
      },
      data: { clickedNext: true }
    })

    const playerStates = await prisma.playerState.findMany({
      where: { gameSessionId }
    })

    const allClickedNext = playerStates.every(state => state.clickedNext)

    if (allClickedNext) {
      const session = await prisma.gameSession.findUnique({
        where: { id: gameSessionId },
        include: { sessionMovies: { orderBy: { position: 'asc' } } }
      })

      const currentMovie = session.sessionMovies.find(m => m.id === session.currentMovieId)
      const currentIndex = session.sessionMovies.findIndex(m => m.id === session.currentMovieId)

      await prisma.sessionMovie.update({
        where: { id: currentMovie.id },
        data: { revealed: true }
      })

      await prisma.playerState.updateMany({
        where: { gameSessionId },
        data: { clickedNext: false }
      })

      if (currentIndex < session.sessionMovies.length - 1) {
        const nextMovie = session.sessionMovies[currentIndex + 1]
        await prisma.gameSession.update({
          where: { id: gameSessionId },
          data: { currentMovieId: nextMovie.id }
        })

        broadcastToRoom(roomCode, {
          type: 'next_movie',
          currentMovie: {
            title: nextMovie.title,
            year: nextMovie.year
          },
          moviesRemaining: session.sessionMovies.length - currentIndex - 2
        }, wss)
      } else {
        await prisma.gameSession.update({
          where: { id: gameSessionId },
          data: { status: 'completed' }
        })

        broadcastToRoom(roomCode, {
          type: 'game_completed',
          message: 'All movies have been revealed!'
        }, wss)
      }
    } else {
      broadcastToRoom(roomCode, {
        type: 'player_clicked_next',
        userId: ws.userId
      }, wss)
    }
  } catch (error) {
    console.error('Click next error:', error)
    ws.send(JSON.stringify({ type: 'error', error: 'Failed to proceed to next movie' }))
  }
}
