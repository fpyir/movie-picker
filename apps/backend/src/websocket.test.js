import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { WebSocketServer, WebSocket } from 'ws'
import { PrismaClient } from '@prisma/client'
import { createServer } from 'http'
import { setupWebSocket } from './websocket.js'

const prisma = new PrismaClient()

describe('WebSocket Game Mode - Not This One', () => {
  let server
  let wss
  let client1
  let client2
  let room
  let user1
  let user2

  beforeEach(async () => {
    await prisma.sessionMovie.deleteMany()
    await prisma.playerState.deleteMany()
    await prisma.movieEntry.deleteMany()
    await prisma.playerMovieList.deleteMany()
    await prisma.gameSession.deleteMany()
    await prisma.room.deleteMany()
    await prisma.user.deleteMany()

    user1 = await prisma.user.create({
      data: { username: 'alice', pin: '1234' }
    })

    user2 = await prisma.user.create({
      data: { username: 'bob', pin: '5678' }
    })

    room = await prisma.room.create({
      data: {
        code: 'ABC123',
        creatorId: user1.id,
        participantId: user2.id,
        status: 'active'
      }
    })

    server = createServer()
    wss = setupWebSocket(server)

    await new Promise(resolve => {
      server.listen(0, () => resolve())
    })

    const port = server.address().port

    client1 = new WebSocket(`ws://localhost:${port}/ws`)
    client2 = new WebSocket(`ws://localhost:${port}/ws`)

    await Promise.all([
      new Promise(resolve => client1.on('open', resolve)),
      new Promise(resolve => client2.on('open', resolve))
    ])

    await authenticateClient(client1, 'alice', '1234')
    await authenticateClient(client2, 'bob', '5678')

    await joinRoom(client1, 'ABC123', 'alice')
    await joinRoom(client2, 'ABC123', 'bob')
  })

  afterEach(async () => {
    client1?.close()
    client2?.close()
    server?.close()
    await new Promise(resolve => setTimeout(resolve, 100))
  })

  describe('select_game_mode', () => {
    it('should allow creator to select game mode', async () => {
      const response = await sendMessage(client1, {
        type: 'select_game_mode',
        roomCode: 'ABC123',
        gameMode: 'not_this_one'
      })

      expect(response.type).toBe('game_mode_selected')
      expect(response.gameMode).toBe('not_this_one')
      expect(response.gameSessionId).toBeDefined()

      const gameSession = await prisma.gameSession.findUnique({
        where: { id: response.gameSessionId },
        include: {
          playerLists: true,
          playerStates: true
        }
      })

      expect(gameSession).toBeDefined()
      expect(gameSession.status).toBe('composing')
      expect(gameSession.playerLists).toHaveLength(2)
      expect(gameSession.playerStates).toHaveLength(2)
    })

    it('should not allow participant to select game mode', async () => {
      const response = await sendMessage(client2, {
        type: 'select_game_mode',
        roomCode: 'ABC123',
        gameMode: 'not_this_one'
      })

      expect(response.type).toBe('error')
      expect(response.error).toBe('Only creator can select game mode')
    })

    it('should return error for non-existent room', async () => {
      const response = await sendMessage(client1, {
        type: 'select_game_mode',
        roomCode: 'INVALID',
        gameMode: 'not_this_one'
      })

      expect(response.type).toBe('error')
      expect(response.error).toBe('Room not found')
    })
  })

  describe('add_movie', () => {
    let gameSessionId

    beforeEach(async () => {
      const response = await sendMessage(client1, {
        type: 'select_game_mode',
        roomCode: 'ABC123',
        gameMode: 'not_this_one'
      })
      gameSessionId = response.gameSessionId
    })

    it('should allow player to add movie to their list', async () => {
      const response = await sendMessage(client1, {
        type: 'add_movie',
        gameSessionId,
        title: 'The Matrix',
        year: 1999
      })

      expect(response.type).toBe('movie_added')
      expect(response.title).toBe('The Matrix')
      expect(response.year).toBe(1999)

      const playerList = await prisma.playerMovieList.findUnique({
        where: {
          gameSessionId_userId: {
            gameSessionId,
            userId: user1.id
          }
        },
        include: { movies: true }
      })

      expect(playerList.movies).toHaveLength(1)
      expect(playerList.movies[0].title).toBe('The Matrix')
    })

    it('should allow multiple movies to be added', async () => {
      await sendMessage(client1, {
        type: 'add_movie',
        gameSessionId,
        title: 'The Matrix',
        year: 1999
      })

      await sendMessage(client1, {
        type: 'add_movie',
        gameSessionId,
        title: 'Inception',
        year: 2010
      })

      const playerList = await prisma.playerMovieList.findUnique({
        where: {
          gameSessionId_userId: {
            gameSessionId,
            userId: user1.id
          }
        },
        include: { movies: true }
      })

      expect(playerList.movies).toHaveLength(2)
    })

    it('should not allow adding movies after marking ready', async () => {
      await sendMessage(client1, {
        type: 'add_movie',
        gameSessionId,
        title: 'The Matrix',
        year: 1999
      })

      await sendMessage(client1, {
        type: 'player_ready',
        gameSessionId,
        roomCode: 'ABC123'
      })

      const response = await sendMessage(client1, {
        type: 'add_movie',
        gameSessionId,
        title: 'Inception',
        year: 2010
      })

      expect(response.type).toBe('error')
      expect(response.error).toBe('Cannot add movies after being ready')
    })
  })

  describe('player_ready', () => {
    let gameSessionId

    beforeEach(async () => {
      const response = await sendMessage(client1, {
        type: 'select_game_mode',
        roomCode: 'ABC123',
        gameMode: 'not_this_one'
      })
      gameSessionId = response.gameSessionId

      await sendMessage(client1, {
        type: 'add_movie',
        gameSessionId,
        title: 'The Matrix',
        year: 1999
      })

      await sendMessage(client2, {
        type: 'add_movie',
        gameSessionId,
        title: 'Inception',
        year: 2010
      })
    })

    it('should mark player as ready', async () => {
      const response = await sendMessage(client1, {
        type: 'player_ready',
        gameSessionId,
        roomCode: 'ABC123'
      })

      expect(response.type).toBe('player_ready_status')
      expect(response.userId).toBe(user1.id)
      expect(response.allReady).toBe(false)

      const playerList = await prisma.playerMovieList.findUnique({
        where: {
          gameSessionId_userId: {
            gameSessionId,
            userId: user1.id
          }
        }
      })

      expect(playerList.isReady).toBe(true)
    })

    it('should start game when both players are ready', async () => {
      await sendMessage(client1, {
        type: 'player_ready',
        gameSessionId,
        roomCode: 'ABC123'
      })

      const gameStartPromise = waitForMessage(client1, 'game_started')

      await sendMessage(client2, {
        type: 'player_ready',
        gameSessionId,
        roomCode: 'ABC123'
      })

      const response = await gameStartPromise

      expect(response.type).toBe('game_started')
      expect(response.currentMovie).toBeDefined()
      expect(response.currentMovie.title).toBeDefined()
      expect(response.totalMovies).toBe(2)

      const gameSession = await prisma.gameSession.findUnique({
        where: { id: gameSessionId },
        include: { sessionMovies: true }
      })

      expect(gameSession.status).toBe('playing')
      expect(gameSession.sessionMovies).toHaveLength(2)
      expect(gameSession.currentMovieId).toBeDefined()
    })

    it('should shuffle movies from both players', async () => {
      await sendMessage(client1, {
        type: 'add_movie',
        gameSessionId,
        title: 'Interstellar',
        year: 2014
      })

      await sendMessage(client1, {
        type: 'player_ready',
        gameSessionId,
        roomCode: 'ABC123'
      })

      const gameStartPromise = waitForMessage(client1, 'game_started')

      await sendMessage(client2, {
        type: 'player_ready',
        gameSessionId,
        roomCode: 'ABC123'
      })

      await gameStartPromise

      const sessionMovies = await prisma.sessionMovie.findMany({
        where: { gameSessionId }
      })

      expect(sessionMovies).toHaveLength(3)

      const titles = sessionMovies.map(m => m.title).sort()
      expect(titles).toEqual(['Inception', 'Interstellar', 'The Matrix'])
    })
  })

  describe('click_next', () => {
    let gameSessionId

    beforeEach(async () => {
      const response = await sendMessage(client1, {
        type: 'select_game_mode',
        roomCode: 'ABC123',
        gameMode: 'not_this_one'
      })
      gameSessionId = response.gameSessionId

      await sendMessage(client1, {
        type: 'add_movie',
        gameSessionId,
        title: 'The Matrix',
        year: 1999
      })

      await sendMessage(client2, {
        type: 'add_movie',
        gameSessionId,
        title: 'Inception',
        year: 2010
      })

      await sendMessage(client1, {
        type: 'player_ready',
        gameSessionId,
        roomCode: 'ABC123'
      })

      const gameStartPromise = waitForMessage(client1, 'game_started')

      await sendMessage(client2, {
        type: 'player_ready',
        gameSessionId,
        roomCode: 'ABC123'
      })

      await gameStartPromise
    })

    it('should register when one player clicks next', async () => {
      const clickedPromise = waitForMessage(client2, 'player_clicked_next')

      await sendMessage(client1, {
        type: 'click_next',
        gameSessionId,
        roomCode: 'ABC123'
      })

      const response = await clickedPromise

      expect(response.type).toBe('player_clicked_next')
      expect(response.userId).toBe(user1.id)

      const playerState = await prisma.playerState.findUnique({
        where: {
          gameSessionId_userId: {
            gameSessionId,
            userId: user1.id
          }
        }
      })

      expect(playerState.clickedNext).toBe(true)
    })

    it('should reveal next movie when both players click next', async () => {
      const session = await prisma.gameSession.findUnique({
        where: { id: gameSessionId },
        include: { sessionMovies: { orderBy: { position: 'asc' } } }
      })

      const firstMovie = session.sessionMovies[0]

      await sendMessage(client1, {
        type: 'click_next',
        gameSessionId,
        roomCode: 'ABC123'
      })

      const nextMoviePromise = waitForMessage(client1, 'next_movie')

      await sendMessage(client2, {
        type: 'click_next',
        gameSessionId,
        roomCode: 'ABC123'
      })

      const response = await nextMoviePromise

      expect(response.type).toBe('next_movie')
      expect(response.currentMovie).toBeDefined()
      expect(response.moviesRemaining).toBe(0)

      const revealedMovie = await prisma.sessionMovie.findUnique({
        where: { id: firstMovie.id }
      })

      expect(revealedMovie.revealed).toBe(true)

      const updatedSession = await prisma.gameSession.findUnique({
        where: { id: gameSessionId }
      })

      expect(updatedSession.currentMovieId).not.toBe(firstMovie.id)
    })

    it('should reset player states after both click next', async () => {
      await sendMessage(client1, {
        type: 'click_next',
        gameSessionId,
        roomCode: 'ABC123'
      })

      const nextMoviePromise = waitForMessage(client1, 'next_movie')

      await sendMessage(client2, {
        type: 'click_next',
        gameSessionId,
        roomCode: 'ABC123'
      })

      await nextMoviePromise

      const playerStates = await prisma.playerState.findMany({
        where: { gameSessionId }
      })

      expect(playerStates.every(state => state.clickedNext === false)).toBe(true)
    })

    it('should complete game when last movie is revealed', async () => {
      await sendMessage(client1, {
        type: 'click_next',
        gameSessionId,
        roomCode: 'ABC123'
      })

      const nextMoviePromise = waitForMessage(client1, 'next_movie')

      await sendMessage(client2, {
        type: 'click_next',
        gameSessionId,
        roomCode: 'ABC123'
      })

      await nextMoviePromise

      await sendMessage(client1, {
        type: 'click_next',
        gameSessionId,
        roomCode: 'ABC123'
      })

      const gameCompletedPromise = waitForMessage(client1, 'game_completed')

      await sendMessage(client2, {
        type: 'click_next',
        gameSessionId,
        roomCode: 'ABC123'
      })

      const response = await gameCompletedPromise

      expect(response.type).toBe('game_completed')
      expect(response.message).toBe('All movies have been revealed!')

      const gameSession = await prisma.gameSession.findUnique({
        where: { id: gameSessionId }
      })

      expect(gameSession.status).toBe('completed')
    })
  })
})

async function authenticateClient(client, username, pin) {
  const response = await sendMessage(client, {
    type: 'auth',
    username,
    pin
  })
  return response
}

async function joinRoom(client, roomCode, username) {
  const response = await sendMessage(client, {
    type: 'join_room',
    roomCode,
    username
  })
  return response
}

function sendMessage(client, message) {
  return new Promise((resolve) => {
    const handler = (data) => {
      const response = JSON.parse(data.toString())
      client.off('message', handler)
      resolve(response)
    }
    client.on('message', handler)
    client.send(JSON.stringify(message))
  })
}

function waitForMessage(client, messageType) {
  return new Promise((resolve) => {
    const handler = (data) => {
      const response = JSON.parse(data.toString())
      if (response.type === messageType) {
        client.off('message', handler)
        resolve(response)
      }
    }
    client.on('message', handler)
  })
}
