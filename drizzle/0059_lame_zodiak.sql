CREATE TABLE "caja" (
	"id" serial PRIMARY KEY NOT NULL,
	"fecha_apertura" timestamp with time zone,
	"fecha_cierre" timestamp with time zone,
	"monto_apertura" real,
	"monto_cierre" real,
	"estado" integer DEFAULT 0,
	"id_usuario" integer,
	"fecha_creada" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "productoVenta" (
	"id" serial PRIMARY KEY NOT NULL,
	"cantidad" integer NOT NULL,
	"precio" real NOT NULL,
	"productoId" integer NOT NULL,
	"ventaId" integer NOT NULL,
	"createdByUserId" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "venta" ALTER COLUMN "tipoComprobantePagoId" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "ingreso" ADD COLUMN "otros" boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE "productoVenta" ADD CONSTRAINT "productoVenta_productoId_producto_id_fk" FOREIGN KEY ("productoId") REFERENCES "public"."producto"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "productoVenta" ADD CONSTRAINT "productoVenta_ventaId_venta_id_fk" FOREIGN KEY ("ventaId") REFERENCES "public"."venta"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "productoVenta" ADD CONSTRAINT "productoVenta_createdByUserId_user_id_fk" FOREIGN KEY ("createdByUserId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;