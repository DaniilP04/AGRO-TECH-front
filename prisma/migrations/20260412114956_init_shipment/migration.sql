-- CreateTable
CREATE TABLE "Shipment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "product" TEXT NOT NULL,
    "quantity" REAL NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "farmerName" TEXT NOT NULL,
    "currentStage" TEXT NOT NULL,
    "expectedDate" DATETIME,
    "alertTriggered" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT
);
