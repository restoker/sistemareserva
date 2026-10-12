CREATE TYPE "public"."motivo_viaje" AS ENUM('turismo', 'negocios', 'otro');--> statement-breakpoint
ALTER TABLE "huesped" ALTER COLUMN "direccion" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "huesped" ADD COLUMN "ciudad" text;--> statement-breakpoint
ALTER TABLE "huesped" ADD COLUMN "procedencia" text;--> statement-breakpoint
ALTER TABLE "huesped" ADD COLUMN "destino" text;--> statement-breakpoint
ALTER TABLE "huesped" ADD COLUMN "medioTransporte" text;--> statement-breakpoint
ALTER TABLE "huesped" ADD COLUMN "motivoViaje" "motivo_viaje" DEFAULT 'otro';