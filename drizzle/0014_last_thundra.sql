ALTER TABLE "estadia" ADD COLUMN "numeroPersonas" integer DEFAULT 1;--> statement-breakpoint
ALTER TABLE "ingreso" ADD COLUMN "comprobantePagoId" integer;--> statement-breakpoint
ALTER TABLE "ingreso" ADD CONSTRAINT "ingreso_comprobantePagoId_comprobantePago_id_fk" FOREIGN KEY ("comprobantePagoId") REFERENCES "public"."comprobantePago"("id") ON DELETE no action ON UPDATE no action;