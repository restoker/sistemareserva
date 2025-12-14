CREATE TABLE "amenities" (
	"id" serial PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"imagen" text,
	CONSTRAINT "amenities_nombre_unique" UNIQUE("nombre")
);
--> statement-breakpoint
ALTER TABLE "adicional" ALTER COLUMN "productoId" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "adicional" ADD CONSTRAINT "adicional_productoId_habitacionId_pk" PRIMARY KEY("productoId","habitacionId");--> statement-breakpoint
ALTER TABLE "adicional" DROP COLUMN "id";