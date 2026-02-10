CREATE TABLE "empresa" (
	"id" text PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"razonSocial" text NOT NULL,
	"ruc" text,
	"color" text,
	"direccion" text,
	"rubro" text,
	"logo" text,
	"email" text,
	"telefono" text,
	"isActive" boolean DEFAULT true,
	CONSTRAINT "empresa_ruc_unique" UNIQUE("ruc")
);
--> statement-breakpoint
ALTER TABLE "adicional" ADD COLUMN "total" real;