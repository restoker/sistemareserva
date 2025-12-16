ALTER TABLE "habitacion" DROP CONSTRAINT "habitacion_amenities_amenities_id_fk";
--> statement-breakpoint
ALTER TABLE "habitacion" ALTER COLUMN "amenities" SET DATA TYPE text[];--> statement-breakpoint
ALTER TABLE "habitacion" ALTER COLUMN "amenities" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "huesped" ADD CONSTRAINT "huesped_pais_pais_id_fk" FOREIGN KEY ("pais") REFERENCES "public"."pais"("id") ON DELETE no action ON UPDATE no action;