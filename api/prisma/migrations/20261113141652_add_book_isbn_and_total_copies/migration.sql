-- Add ISBN as nullable first to preserve existing records
ALTER TABLE "Book"
ADD COLUMN "isbn" TEXT;

-- Give existing books unique placeholder ISBNs
UPDATE "Book"
SET "isbn" = 'LEGACY-' || "id"::TEXT
WHERE "isbn" IS NULL;

-- Make ISBN required after populating existing records
ALTER TABLE "Book"
ALTER COLUMN "isbn" SET NOT NULL;

-- Add totalCopies with a default of 1
ALTER TABLE "Book"
ADD COLUMN "totalCopies" INTEGER NOT NULL DEFAULT 1;

-- Enforce ISBN uniqueness
CREATE UNIQUE INDEX "Book_isbn_key"
ON "Book"("isbn");