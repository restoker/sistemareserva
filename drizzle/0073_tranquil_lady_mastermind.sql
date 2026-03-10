ALTER TABLE "venta" ADD COLUMN "cliente" text;--> statement-breakpoint
ALTER TABLE "venta" ADD COLUMN "numeroDocumento" text;--> statement-breakpoint
ALTER TABLE "venta" ADD COLUMN "direccion" text;--> statement-breakpoint
ALTER TABLE "venta" ADD COLUMN "tipoDocumento" text;--> statement-breakpoint
ALTER TABLE "venta" ADD CONSTRAINT "venta_tipoDocumento_tipo_documento_id_fk" FOREIGN KEY ("tipoDocumento") REFERENCES "public"."tipo_documento"("id") ON DELETE no action ON UPDATE no action;