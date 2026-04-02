ALTER TABLE "habitacionAlquiler" ADD COLUMN "tipoPagoId" text NOT NULL;--> statement-breakpoint
ALTER TABLE "venta" ADD COLUMN "isTemporal" boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE "habitacionAlquiler" ADD CONSTRAINT "habitacionAlquiler_tipoPagoId_tipoPago_id_fk" FOREIGN KEY ("tipoPagoId") REFERENCES "public"."tipoPago"("id") ON DELETE no action ON UPDATE no action;