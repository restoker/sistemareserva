CREATE TYPE "public"."modalidad_traslado" AS ENUM('01', '02');--> statement-breakpoint
CREATE TYPE "public"."unidad_peso_guia" AS ENUM('KGM', 'TNE');--> statement-breakpoint
CREATE TABLE "guiaRemision" (
	"id" serial PRIMARY KEY NOT NULL,
	"version" text DEFAULT '2022' NOT NULL,
	"tipo_doc" text DEFAULT '09' NOT NULL,
	"serie" text NOT NULL,
	"numero" text NOT NULL,
	"fecha_emision" timestamp with time zone DEFAULT now() NOT NULL,
	"observacion" text,
	"destinatario_tipo_doc" text NOT NULL,
	"destinatario_num_doc" text NOT NULL,
	"destinatario_nombre" text NOT NULL,
	"destinatario_tipo_documento_id" text,
	"cod_traslado" text NOT NULL,
	"des_traslado" text,
	"mod_traslado" "modalidad_traslado" NOT NULL,
	"fec_traslado" timestamp with time zone NOT NULL,
	"peso_total" real NOT NULL,
	"und_peso_total" "unidad_peso_guia" DEFAULT 'KGM' NOT NULL,
	"num_bultos" integer,
	"indicadores" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"partida" jsonb NOT NULL,
	"llegada" jsonb NOT NULL,
	"transportista" jsonb,
	"vehiculo" jsonb,
	"choferes" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"add_docs" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"detalles" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"estado" boolean DEFAULT true,
	"ticket" text,
	"hash" text,
	"xml" text,
	"cdr" text,
	"sunat_code" text,
	"estado_sunat" text,
	"observaciones_sunat" jsonb DEFAULT '[]'::jsonb,
	"comprobante_pago_id" integer,
	"tipo_comprobante_pago_id" integer NOT NULL,
	"created_by_user_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "guiaRemision" ADD CONSTRAINT "guiaRemision_destinatario_tipo_documento_id_tipo_documento_id_fk" FOREIGN KEY ("destinatario_tipo_documento_id") REFERENCES "public"."tipo_documento"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guiaRemision" ADD CONSTRAINT "guiaRemision_comprobante_pago_id_comprobantePago_id_fk" FOREIGN KEY ("comprobante_pago_id") REFERENCES "public"."comprobantePago"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guiaRemision" ADD CONSTRAINT "guiaRemision_tipo_comprobante_pago_id_tipoComprobantePago_id_fk" FOREIGN KEY ("tipo_comprobante_pago_id") REFERENCES "public"."tipoComprobantePago"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guiaRemision" ADD CONSTRAINT "guiaRemision_created_by_user_id_user_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_guia_remision_serie_numero" ON "guiaRemision" USING btree ("serie","numero");--> statement-breakpoint
CREATE INDEX "idx_guia_remision_estado_sunat" ON "guiaRemision" USING btree ("estado_sunat");--> statement-breakpoint
CREATE INDEX "idx_guia_remision_ticket" ON "guiaRemision" USING btree ("ticket");--> statement-breakpoint
CREATE INDEX "idx_guia_remision_comprobante_pago" ON "guiaRemision" USING btree ("comprobante_pago_id");--> statement-breakpoint
CREATE INDEX "idx_guia_remision_fec_traslado" ON "guiaRemision" USING btree ("fec_traslado");