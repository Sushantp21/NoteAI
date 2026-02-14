-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Meeting" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "title" TEXT,
    "description" TEXT,
    "meetingUrl" TEXT,
    "startTime" DATETIME,
    "endTime" DATETIME,
    "attendees" JSONB,
    "calendarEventId" TEXT,
    "isFromCalendar" BOOLEAN NOT NULL DEFAULT false,
    "transcript" TEXT,
    "summary" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Meeting_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Meeting" ("attendees", "calendarEventId", "createdAt", "description", "endTime", "id", "isFromCalendar", "meetingUrl", "startTime", "title", "updatedAt", "userId") SELECT "attendees", "calendarEventId", "createdAt", "description", "endTime", "id", "isFromCalendar", "meetingUrl", "startTime", "title", "updatedAt", "userId" FROM "Meeting";
DROP TABLE "Meeting";
ALTER TABLE "new_Meeting" RENAME TO "Meeting";
CREATE UNIQUE INDEX "Meeting_calendarEventId_key" ON "Meeting"("calendarEventId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
