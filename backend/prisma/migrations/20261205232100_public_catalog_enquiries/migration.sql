ALTER TABLE "Product" ADD COLUMN "isPublished" BOOLEAN NOT NULL DEFAULT TRUE;

UPDATE "Product"
SET "isPublished" = FALSE
WHERE "slug" NOT IN ('kriya-ortho-latex-mattress', 'kriya-fully-latex-mattress');
