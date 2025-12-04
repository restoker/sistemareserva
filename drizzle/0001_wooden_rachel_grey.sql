ALTER TABLE "tipo_pago" RENAME TO "tipoPago";--> statement-breakpoint
ALTER TABLE "estadia" DROP CONSTRAINT "estadia_tipoPagoId_tipo_pago_id_fk";
--> statement-breakpoint
ALTER TABLE "reserva" DROP CONSTRAINT "reserva_tipoPagoId_tipo_pago_id_fk";
--> statement-breakpoint
ALTER TABLE "estadia" ADD CONSTRAINT "estadia_tipoPagoId_tipoPago_id_fk" FOREIGN KEY ("tipoPagoId") REFERENCES "public"."tipoPago"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reserva" ADD CONSTRAINT "reserva_tipoPagoId_tipoPago_id_fk" FOREIGN KEY ("tipoPagoId") REFERENCES "public"."tipoPago"("id") ON DELETE no action ON UPDATE no action;