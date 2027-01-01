-- FAQs were still sorted by last update, so number them in the order shown now
UPDATE "Entry" SET "position" = (
    SELECT COUNT(*) FROM "Entry" AS e
    WHERE e."shop" = "Entry"."shop" AND e."type" = "Entry"."type"
      AND (e."updatedAt" > "Entry"."updatedAt"
        OR (e."updatedAt" = "Entry"."updatedAt" AND e."id" < "Entry"."id"))
) WHERE "type" = 'faq';
