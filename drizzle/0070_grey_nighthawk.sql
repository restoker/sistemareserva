ALTER TABLE "venta" RENAME COLUMN "tipoComprobantePagoId" TO "comprobantePagoId";--> statement-breakpoint
ALTER TABLE "venta" DROP CONSTRAINT "venta_tipoComprobantePagoId_tipoComprobantePago_id_fk";
--> statement-breakpoint
ALTER TABLE "venta" ADD CONSTRAINT "venta_comprobantePagoId_comprobantePago_id_fk" FOREIGN KEY ("comprobantePagoId") REFERENCES "public"."comprobantePago"("id") ON DELETE no action ON UPDATE no action;