CREATE TABLE "amenities_habitacion" (
	"id" text PRIMARY KEY NOT NULL,
	"habitacionId" text NOT NULL,
	"amenitiesId" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "habitacion" ALTER COLUMN "nombre" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "habitacion" ALTER COLUMN "descripcion" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "amenities_habitacion" ADD CONSTRAINT "amenities_habitacion_habitacionId_habitacion_id_fk" FOREIGN KEY ("habitacionId") REFERENCES "public"."habitacion"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "amenities_habitacion" ADD CONSTRAINT "amenities_habitacion_amenitiesId_amenities_id_fk" FOREIGN KEY ("amenitiesId") REFERENCES "public"."amenities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "habitacion" DROP COLUMN "amenities";--> statement-breakpoint
ALTER TABLE "habitacion" ADD CONSTRAINT "habitacion_numero_unique" UNIQUE("numero");