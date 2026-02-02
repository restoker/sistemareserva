CREATE TABLE "proveedores" (
	"id" text PRIMARY KEY NOT NULL,
	"numeroDocumento" text,
	"nombreCompleto" text NOT NULL,
	"direccion" text,
	"razonSocial" text,
	"telefono" text,
	"email" text,
	"activo" boolean DEFAULT true,
	"tipoDocumento" text NOT NULL,
	CONSTRAINT "proveedores_numeroDocumento_unique" UNIQUE("numeroDocumento")
);
--> statement-breakpoint
ALTER TABLE "proveedores" ADD CONSTRAINT "proveedores_tipoDocumento_tipo_documento_id_fk" FOREIGN KEY ("tipoDocumento") REFERENCES "public"."tipo_documento"("id") ON DELETE no action ON UPDATE no action;