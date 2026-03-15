ALTER TABLE "huesped" DROP CONSTRAINT "huesped_telefono_unique";--> statement-breakpoint
ALTER TABLE "huesped" ALTER COLUMN "telefono" DROP NOT NULL;