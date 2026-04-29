-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Shipment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "product" TEXT NOT NULL,
    "quantity" REAL NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "farmerName" TEXT NOT NULL,
    "currentStage" TEXT NOT NULL DEFAULT 'warehouse',
    "expectedDate" DATETIME,
    "alertTriggered" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT
);
INSERT INTO "new_Shipment" ("alertTriggered", "createdAt", "currentStage", "expectedDate", "farmerName", "id", "notes", "product", "quantity", "status", "updatedAt") SELECT "alertTriggered", "createdAt", "currentStage", "expectedDate", "farmerName", "id", "notes", "product", "quantity", "status", "updatedAt" FROM "Shipment";
DROP TABLE "Shipment";
ALTER TABLE "new_Shipment" RENAME TO "Shipment";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
