ALTER TABLE "reserva" ALTER COLUMN "precioAcordado" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "producto" ADD COLUMN "isBar" boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE "estadia" DROP COLUMN "horaEntrada";--> statement-breakpoint
ALTER TABLE "estadia" DROP COLUMN "horaSalida";