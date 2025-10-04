-- AlterTable
ALTER TABLE "Room" ADD COLUMN "gameMode" TEXT;

-- CreateTable
CREATE TABLE "GameSession" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "roomId" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'composing',
    "currentMovieId" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "GameSession_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "Room" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PlayerMovieList" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "gameSessionId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "isReady" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "PlayerMovieList_gameSessionId_fkey" FOREIGN KEY ("gameSessionId") REFERENCES "GameSession" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MovieEntry" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "playerListId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "year" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MovieEntry_playerListId_fkey" FOREIGN KEY ("playerListId") REFERENCES "PlayerMovieList" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SessionMovie" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "gameSessionId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "year" INTEGER,
    "revealed" BOOLEAN NOT NULL DEFAULT false,
    "position" INTEGER NOT NULL,
    CONSTRAINT "SessionMovie_gameSessionId_fkey" FOREIGN KEY ("gameSessionId") REFERENCES "GameSession" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PlayerState" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "gameSessionId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "clickedNext" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "PlayerState_gameSessionId_fkey" FOREIGN KEY ("gameSessionId") REFERENCES "GameSession" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "PlayerMovieList_gameSessionId_userId_key" ON "PlayerMovieList"("gameSessionId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "PlayerState_gameSessionId_userId_key" ON "PlayerState"("gameSessionId", "userId");
