ALTER TABLE "estadia" DROP CONSTRAINT "estadia_comprobantePagoId_comprobantePago_id_fk";
--> statement-breakpoint
ALTER TABLE "reserva" DROP CONSTRAINT "reserva_comprobantePagoId_comprobantePago_id_fk";
--> statement-breakpoint
ALTER TABLE "estadia" DROP COLUMN "comprobantePagoId";--> statement-breakpoint
ALTER TABLE "reserva" DROP COLUMN "comprobantePagoId";