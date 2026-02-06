CREATE TABLE "tipoComprobantePago" (
	"id" serial PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"estado" boolean DEFAULT true,
	"series" text NOT NULL,
	"numero" text NOT NULL,
	"correlative" integer NOT NULL
);
--> statement-breakpoint
DROP TABLE "tipoVoleta" CASCADE;