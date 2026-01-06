ALTER TABLE "estadia" ALTER COLUMN "fechaEntrada" SET DATA TYPE timestamp with time zone;--> statement-breakpoint
ALTER TABLE "estadia" ALTER COLUMN "fechaSalida" SET DATA TYPE timestamp with time zone;--> statement-breakpoint
ALTER TABLE "estadia" ALTER COLUMN "horaEntrada" SET DATA TYPE timestamp with time zone;--> statement-breakpoint
ALTER TABLE "estadia" ALTER COLUMN "horaSalida" SET DATA TYPE timestamp with time zone;--> statement-breakpoint
ALTER TABLE "reserva" ALTER COLUMN "fechaEntrada" SET DATA TYPE timestamp with time zone;--> statement-breakpoint
ALTER TABLE "reserva" ALTER COLUMN "fechaSalida" SET DATA TYPE timestamp with time zone;--> statement-breakpoint
ALTER TABLE "reserva" ALTER COLUMN "horaRecojo" SET DATA TYPE timestamp with time zone;