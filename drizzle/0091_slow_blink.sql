ALTER TABLE "comprobantePago" ADD COLUMN "numeroDocumento" text;--> statement-breakpoint
ALTER TABLE "comprobantePago" ADD COLUMN "nombre" text;--> statement-breakpoint
ALTER TABLE "comprobantePago" ADD COLUMN "tipoDocumentoId" integer;--> statement-breakpoint
ALTER TABLE "comprobantePago" ADD CONSTRAINT "comprobantePago_tipoDocumentoId_tipo_documento_id_fk" FOREIGN KEY ("tipoDocumentoId") REFERENCES "public"."tipo_documento"("id") ON DELETE no action ON UPDATE no action;