CREATE TABLE "procesoScanner" (
	"id" text PRIMARY KEY NOT NULL,
	"numeroProceso" text NOT NULL,
	"correlativo" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"isActive" boolean DEFAULT true,
	CONSTRAINT "procesoScanner_numeroProceso_unique" UNIQUE("numeroProceso")
);
--> statement-breakpoint
ALTER TABLE "huesped" ADD COLUMN "facurarNumeroDocumento" text;--> statement-breakpoint
ALTER TABLE "huesped" ADD COLUMN "facurarRazonSocial" text;--> statement-breakpoint
ALTER TABLE "huesped" ADD COLUMN "facurarDireccion" text;--> statement-breakpoint
ALTER TABLE "huesped" ADD COLUMN "facurarEmail" text;--> statement-breakpoint
ALTER TABLE "huesped" ADD COLUMN "facurarTelefono" text;--> statement-breakpoint
ALTER TABLE "huesped" ADD COLUMN "firma" text;--> statement-breakpoint
ALTER TABLE "huesped" ADD COLUMN "firmaRecepcionista" text;