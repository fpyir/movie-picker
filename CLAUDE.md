# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Turborepo monorepo for a movie picker application with two apps:
- **Frontend**: Vue 3 + Vite + Vue Router + Tailwind CSS (port 3000)
- **Backend**: Express.js + Prisma ORM + SQLite + WebSocket server (port 3001)

## Common Commands

### Development
```bash
npm run dev          # Run both frontend and backend in development mode
npm run build        # Build all apps
npm run lint         # Lint all apps
```

### Frontend-specific (run from `apps/frontend/`)
```bash
npm run dev          # Start Vite dev server on port 3000
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Lint frontend code
```

### Backend-specific (run from `apps/backend/`)
```bash
npm run dev                  # Start Express server with --watch on port 3001
npm run prisma:generate      # Generate Prisma Client
npm run prisma:migrate       # Create and apply database migrations
npm run lint                 # Lint backend code
```

## Architecture

### Monorepo Structure
- Uses Turborepo for task orchestration and caching
- npm workspaces for dependency management
- All workspace dependencies are hoisted to root `node_modules`

### Frontend
- Entry point: `apps/frontend/src/main.js`
- Router configuration: `apps/frontend/src/router/index.js`
- Main routes: `/login`, `/` (Home), `/room`, `/movies`, `/picker`
- Auth guard protects all routes except `/login`
- Tailwind CSS configured via `tailwind.config.js` and `postcss.config.js`
- All views are in `apps/frontend/src/views/`
- Services in `apps/frontend/src/services/`:
  - `auth.js`: Manages credentials in localStorage
  - `api.js`: REST API calls with auth headers
  - `websocket.js`: WebSocket service for real-time communication

### Backend
- Entry point: `apps/backend/src/index.js`
- Database: SQLite file at `apps/backend/prisma/dev.db`
- Prisma schema: `apps/backend/prisma/schema.prisma`
- Database models:
  - `User`: username (unique), pin (4-digit)
  - `Room`: code (unique, 6-char), creatorId, participantId, status
  - `Movie`: title, year, genre, rating, watched status
- WebSocket server: `apps/backend/src/websocket.js`
  - Path: `ws://localhost:3001/ws`
  - Handles auth, room joining, and real-time updates
- Auth middleware: `apps/backend/src/middleware/auth.js`
  - Validates `x-username` and `x-pin` headers
- After schema changes, always run `npm run prisma:migrate` then `npm run prisma:generate`

### Database Workflow
1. Modify `apps/backend/prisma/schema.prisma`
2. Run `cd apps/backend && npm run prisma:migrate` to create and apply migration
3. Prisma Client is auto-generated during migration, but can be manually run with `npm run prisma:generate`

## Authentication System
- Anonymous users identified by username + 4-digit PIN
- Credentials stored in localStorage on frontend
- All authenticated requests include `x-username` and `x-pin` headers
- Single `/api/register` endpoint handles both signup and login
- Auth guard on frontend router redirects unauthenticated users to `/login`

## Room System (Real-time Collaboration)
- One user creates a room, gets auto-generated 6-character code
- Second user joins using the code
- WebSocket connection established for real-time updates
- Both users see live participant status
- Room can be started when both users have joined
- WebSocket message types:
  - `auth`: Authenticate WebSocket connection
  - `join_room`: Join a room by code
  - `start_room`: Start the room (when both users present)
  - `room_update`: Broadcast room state changes
  - `room_started`: Broadcast when room becomes active

## Tech Stack
- **Frontend**: Vue 3, Vue Router, Vite, Tailwind CSS
- **Backend**: Express.js, Prisma ORM, SQLite, WebSocket (ws)
- **Build Tool**: Turborepo
- **Node Version**: >= 18.0.0
