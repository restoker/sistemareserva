CREATE TABLE "compras" (
	"id" text PRIMARY KEY NOT NULL,
	"monto" real NOT NULL,
	"numeroComprobante" text NOT NULL,
	"isACredito" boolean DEFAULT false,
	"numeroDiasCredito" integer,
	"fechaComprobante" timestamp with time zone,
	"userId" text NOT NULL,
	"proveedor" text NOT NULL,
	"cajaId" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "productoCompra" (
	"id" text PRIMARY KEY NOT NULL,
	"productoId" text NOT NULL,
	"compraId" text NOT NULL,
	"cantidad" integer NOT NULL,
	"precioCompra" real NOT NULL,
	"created_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "compras" ADD CONSTRAINT "compras_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "compras" ADD CONSTRAINT "compras_proveedor_proveedores_id_fk" FOREIGN KEY ("proveedor") REFERENCES "public"."proveedores"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "compras" ADD CONSTRAINT "compras_cajaId_caja_id_fk" FOREIGN KEY ("cajaId") REFERENCES "public"."caja"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "productoCompra" ADD CONSTRAINT "productoCompra_productoId_producto_id_fk" FOREIGN KEY ("productoId") REFERENCES "public"."producto"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "productoCompra" ADD CONSTRAINT "productoCompra_compraId_compras_id_fk" FOREIGN KEY ("compraId") REFERENCES "public"."compras"("id") ON DELETE no action ON UPDATE no action;