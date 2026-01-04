ALTER TABLE "reserva" ALTER COLUMN "horaRecojo" SET DATA TYPE date;--> statement-breakpoint
ALTER TABLE "reserva" ALTER COLUMN "horaRecojo" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "reserva" DROP COLUMN "checkIn";