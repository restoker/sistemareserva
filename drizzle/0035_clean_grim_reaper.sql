CREATE TYPE "public"."tipo_nota_electronica" AS ENUM('07', '08');--> statement-breakpoint
CREATE TABLE "notaElectronica" (
	"id" serial PRIMARY KEY NOT NULL,
	"tipo_doc" "tipo_nota_electronica" NOT NULL,
	"serie" text NOT NULL,
	"numero" text NOT NULL,
	"tip_doc_afectado" text NOT NULL,
	"num_doc_afectado" text NOT NULL,
	"cod_motivo" text NOT NULL,
	"des_motivo" text NOT NULL,
	"moneda" text DEFAULT 'PEN' NOT NULL,
	"subtotal" real DEFAULT 0 NOT NULL,
	"igv" real DEFAULT 0 NOT NULL,
	"monto" real NOT NULL,
	"detalles" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"cliente_nombre" text NOT NULL,
	"cliente_numero_documento" text NOT NULL,
	"cliente_tipo_documento_id" text,
	"estado" boolean DEFAULT true,
	"hash" text,
	"xml" text,
	"cdr" text,
	"sunat_code" text,
	"estado_sunat" text,
	"observaciones_sunat" jsonb DEFAULT '[]'::jsonb,
	"comprobante_afectado_id" integer NOT NULL,
	"tipo_comprobante_pago_id" integer NOT NULL,
	"created_by_user_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "notaElectronica" ADD CONSTRAINT "notaElectronica_cliente_tipo_documento_id_tipo_documento_id_fk" FOREIGN KEY ("cliente_tipo_documento_id") REFERENCES "public"."tipo_documento"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notaElectronica" ADD CONSTRAINT "notaElectronica_comprobante_afectado_id_comprobantePago_id_fk" FOREIGN KEY ("comprobante_afectado_id") REFERENCES "public"."comprobantePago"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notaElectronica" ADD CONSTRAINT "notaElectronica_tipo_comprobante_pago_id_tipoComprobantePago_id_fk" FOREIGN KEY ("tipo_comprobante_pago_id") REFERENCES "public"."tipoComprobantePago"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notaElectronica" ADD CONSTRAINT "notaElectronica_created_by_user_id_user_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_nota_electronica_comprobante_afectado" ON "notaElectronica" USING btree ("comprobante_afectado_id");--> statement-breakpoint
CREATE INDEX "idx_nota_electronica_estado_sunat" ON "notaElectronica" USING btree ("estado_sunat");--> statement-breakpoint
CREATE INDEX "idx_nota_electronica_tipo_doc" ON "notaElectronica" USING btree ("tipo_doc");