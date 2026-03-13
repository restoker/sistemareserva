ALTER TABLE "caja" ALTER COLUMN "id" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "egreso" ADD COLUMN "cajaId" text NOT NULL;--> statement-breakpoint
ALTER TABLE "ingreso" ADD COLUMN "cajaId" text NOT NULL;--> statement-breakpoint
ALTER TABLE "venta" ADD COLUMN "cajaId" text NOT NULL;--> statement-breakpoint
ALTER TABLE "egreso" ADD CONSTRAINT "egreso_cajaId_caja_id_fk" FOREIGN KEY ("cajaId") REFERENCES "public"."caja"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ingreso" ADD CONSTRAINT "ingreso_cajaId_caja_id_fk" FOREIGN KEY ("cajaId") REFERENCES "public"."caja"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "venta" ADD CONSTRAINT "venta_cajaId_caja_id_fk" FOREIGN KEY ("cajaId") REFERENCES "public"."caja"("id") ON DELETE no action ON UPDATE no action;