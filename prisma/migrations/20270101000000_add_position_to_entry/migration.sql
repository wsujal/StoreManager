-- AlterTable
ALTER TABLE "Entry" ADD COLUMN "position" INTEGER NOT NULL DEFAULT 0;

-- Number existing entries so they keep their current order (newest first)
UPDATE "Entry" SET "position" = (
    SELECT COUNT(*) FROM "Entry" AS e
    WHERE e."shop" = "Entry"."shop" AND e."type" = "Entry"."type"
      AND (e."updatedAt" > "Entry"."updatedAt"
        OR (e."updatedAt" = "Entry"."updatedAt" AND e."id" < "Entry"."id"))
);
