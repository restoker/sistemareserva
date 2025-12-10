CREATE TABLE "tipoVoleta" (
	"id" serial PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"estado" boolean DEFAULT true,
	"series" text NOT NULL,
	"numero" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "tipo_habitacion" DROP COLUMN "precio";