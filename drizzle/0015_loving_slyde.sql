ALTER TABLE "reserva" ADD COLUMN "horaEntrada" time NOT NULL;--> statement-breakpoint
ALTER TABLE "reserva" ADD COLUMN "horaSalida" time NOT NULL;--> statement-breakpoint
ALTER TABLE "cliente_reservante" ADD CONSTRAINT "cliente_reservante_numeroDocumento_unique" UNIQUE("numeroDocumento");