ALTER TABLE "cliente_reservante" DROP CONSTRAINT "cliente_reservante_habitacion_habitacion_id_fk";
--> statement-breakpoint
ALTER TABLE "cliente_reservante" ADD COLUMN "habitualidad" integer DEFAULT 0;--> statement-breakpoint
ALTER TABLE "reserva" ADD COLUMN "horaRecojo" time NOT NULL;--> statement-breakpoint
ALTER TABLE "cliente_reservante" DROP COLUMN "adicional";--> statement-breakpoint
ALTER TABLE "cliente_reservante" DROP COLUMN "habitacion";