CREATE TABLE "pais" (
	"id" text PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "adicional" ADD COLUMN "created_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "habitacion" ADD COLUMN "amenities" text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "cliente_reservante" ADD CONSTRAINT "cliente_reservante_pais_pais_id_fk" FOREIGN KEY ("pais") REFERENCES "public"."pais"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "habitacion" ADD CONSTRAINT "habitacion_amenities_amenities_id_fk" FOREIGN KEY ("amenities") REFERENCES "public"."amenities"("id") ON DELETE no action ON UPDATE no action;