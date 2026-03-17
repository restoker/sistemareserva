ALTER TABLE "adicional" DROP CONSTRAINT "adicional_productoId_habitacionId_pk";--> statement-breakpoint
ALTER TABLE "adicional" ADD COLUMN "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL;