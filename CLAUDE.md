# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Turborepo monorepo for a movie picker application with two apps:
- **Frontend**: Vue 3 + Vite + Vue Router + Tailwind CSS (port 3000)
- **Backend**: Express.js + Prisma ORM + SQLite (port 3001)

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
- Three main routes: `/` (Home), `/movies` (Movies), `/picker` (Picker)
- Tailwind CSS configured via `tailwind.config.js` and `postcss.config.js`
- All views are in `apps/frontend/src/views/`

### Backend
- Entry point: `apps/backend/src/index.js`
- Database: SQLite file at `apps/backend/prisma/dev.db`
- Prisma schema: `apps/backend/prisma/schema.prisma`
- Database models: `Movie` (with title, year, genre, rating, watched status) and `User`
- After schema changes, always run `npm run prisma:migrate` then `npm run prisma:generate`

### Database Workflow
1. Modify `apps/backend/prisma/schema.prisma`
2. Run `cd apps/backend && npm run prisma:migrate` to create and apply migration
3. Prisma Client is auto-generated during migration, but can be manually run with `npm run prisma:generate`

## Tech Stack
- **Frontend**: Vue 3, Vue Router, Vite, Tailwind CSS
- **Backend**: Express.js, Prisma ORM, SQLite
- **Build Tool**: Turborepo
- **Node Version**: >= 18.0.0
