# Movie Picker

A web application to help you and your girlfriend pick movies to watch together.

## Project Structure

This is a monorepo managed by Turborepo with the following structure:

```
movie-picker/
├── apps/
│   ├── frontend/     # Vue 3 + Vite + Tailwind CSS
│   └── backend/      # Express + Prisma + SQLite
└── packages/         # Shared packages (if needed)
```

## Getting Started

### Prerequisites

- Node.js >= 18.0.0
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up the database:
```bash
cd apps/backend
npm run prisma:migrate
npm run prisma:generate
cd ../..
```

### Development

Run both frontend and backend in development mode:
```bash
npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

### Available Scripts

- `npm run dev` - Start all apps in development mode
- `npm run build` - Build all apps
- `npm run lint` - Lint all apps

## Tech Stack

### Frontend
- Vue 3
- Vue Router
- Vite
- Tailwind CSS

### Backend
- Express.js
- Prisma ORM
- SQLite Database

### Tooling
- Turborepo
- ESLint
