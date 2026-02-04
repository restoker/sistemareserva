CREATE TABLE "lugarVenta" (
	"id" text PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"activo" boolean DEFAULT true,
	CONSTRAINT "lugarVenta_nombre_unique" UNIQUE("nombre")
);
--> statement-breakpoint
ALTER TABLE "producto" RENAME COLUMN "lugarVenta" TO "lugarVentaId";--> statement-breakpoint
ALTER TABLE "producto" ADD CONSTRAINT "producto_lugarVentaId_lugarVenta_id_fk" FOREIGN KEY ("lugarVentaId") REFERENCES "public"."lugarVenta"("id") ON DELETE no action ON UPDATE no action;