CREATE TYPE "public"."motivo_egreso" AS ENUM('compras', 'servicios', 'remuneracion', 'administrativo', 'caja-fuerte');--> statement-breakpoint
CREATE TYPE "public"."tipo_comprobante_pago" AS ENUM('ticket', 'boleta', 'factura', 'recivo-honorario');--> statement-breakpoint
CREATE TABLE "egreso" (
	"id" text PRIMARY KEY NOT NULL,
	"motivo" "motivo_egreso" NOT NULL,
	"tipoDocumento" "tipo_comprobante_pago",
	"serie" text,
	"numero" text,
	"fecha" timestamp with time zone,
	"descripcion" text NOT NULL,
	"monto" real NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"createdByUserId" text
);
--> statement-breakpoint
CREATE TABLE "ingreso" (
	"id" text PRIMARY KEY NOT NULL,
	"monto" real NOT NULL,
	"descripcion" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"createdByUserId" text,
	"tipoPagoId" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "egreso" ADD CONSTRAINT "egreso_createdByUserId_user_id_fk" FOREIGN KEY ("createdByUserId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ingreso" ADD CONSTRAINT "ingreso_createdByUserId_user_id_fk" FOREIGN KEY ("createdByUserId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ingreso" ADD CONSTRAINT "ingreso_tipoPagoId_tipoPago_id_fk" FOREIGN KEY ("tipoPagoId") REFERENCES "public"."tipoPago"("id") ON DELETE no action ON UPDATE no action;