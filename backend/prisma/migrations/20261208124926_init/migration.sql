-- CreateTable
CREATE TABLE "races" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "trackId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "time" TEXT NOT NULL,
    "plannedDuration" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Scheduled',
    "startTime" TIMESTAMP(3),
    "endTime" TIMESTAMP(3),
    "actualDuration" TEXT,

    CONSTRAINT "races_pkey" PRIMARY KEY ("id")
);
