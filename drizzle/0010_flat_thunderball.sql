ALTER TABLE "recojo" ADD COLUMN "traslado" boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE "reserva" ADD COLUMN "isReingreso" boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE "reserva" ADD COLUMN "isReingresoId" text;