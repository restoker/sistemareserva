ALTER TABLE "huesped" ADD COLUMN "paisResidencia" text NOT NULL;--> statement-breakpoint
ALTER TABLE "temporalInfoHuesped" ADD COLUMN "paisResidencia" text NOT NULL;--> statement-breakpoint
ALTER TABLE "huesped" ADD CONSTRAINT "huesped_paisResidencia_pais_id_fk" FOREIGN KEY ("paisResidencia") REFERENCES "public"."pais"("id") ON DELETE no action ON UPDATE no action;