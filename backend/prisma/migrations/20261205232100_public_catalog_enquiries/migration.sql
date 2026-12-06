ALTER TABLE "Product" ADD COLUMN "isPublished" BOOLEAN NOT NULL DEFAULT 1;

UPDATE "Product"
SET "isPublished" = 0
WHERE "slug" NOT IN ('kriya-ortho-latex-mattress', 'kriya-fully-latex-mattress');
