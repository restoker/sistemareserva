ALTER TABLE "habitacionAlquiler" ADD COLUMN "cajaId" text NOT NULL;--> statement-breakpoint
ALTER TABLE "venta" ADD COLUMN "updated_at" timestamp with time zone DEFAULT now();--> statement-breakpoint
ALTER TABLE "habitacionAlquiler" ADD CONSTRAINT "habitacionAlquiler_cajaId_caja_id_fk" FOREIGN KEY ("cajaId") REFERENCES "public"."caja"("id") ON DELETE no action ON UPDATE no action;