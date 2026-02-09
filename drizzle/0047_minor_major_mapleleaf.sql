CREATE TABLE "venta" (
	"id" serial PRIMARY KEY NOT NULL,
	"lugarVentaId" text NOT NULL,
	"tipoComprobantePagoId" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"createdByUserId" text
);
--> statement-breakpoint
ALTER TABLE "adicional" ALTER COLUMN "created_at" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "adicional" ADD COLUMN "createdByUserId" text;--> statement-breakpoint
ALTER TABLE "producto" ADD COLUMN "precioTurista" real NOT NULL;--> statement-breakpoint
ALTER TABLE "producto" ADD COLUMN "precioPersonal" real NOT NULL;--> statement-breakpoint
ALTER TABLE "venta" ADD CONSTRAINT "venta_lugarVentaId_lugarVenta_id_fk" FOREIGN KEY ("lugarVentaId") REFERENCES "public"."lugarVenta"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "venta" ADD CONSTRAINT "venta_tipoComprobantePagoId_tipoComprobantePago_id_fk" FOREIGN KEY ("tipoComprobantePagoId") REFERENCES "public"."tipoComprobantePago"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "venta" ADD CONSTRAINT "venta_createdByUserId_user_id_fk" FOREIGN KEY ("createdByUserId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "adicional" ADD CONSTRAINT "adicional_createdByUserId_user_id_fk" FOREIGN KEY ("createdByUserId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;