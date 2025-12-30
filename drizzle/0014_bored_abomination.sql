ALTER TABLE "cliente_reservante" DROP CONSTRAINT "cliente_reservante_pais_pais_id_fk";
--> statement-breakpoint
ALTER TABLE "cliente_reservante" ALTER COLUMN "direccion" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "cliente_reservante" ALTER COLUMN "email" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "agencias" ADD COLUMN "ruc" text;--> statement-breakpoint
ALTER TABLE "reserva" ADD COLUMN "precioRecojo" real DEFAULT 0;--> statement-breakpoint
ALTER TABLE "reserva" ADD COLUMN "precioTraslado" real DEFAULT 0;--> statement-breakpoint
ALTER TABLE "cliente_reservante" DROP COLUMN "pais";--> statement-breakpoint
ALTER TABLE "reserva" DROP COLUMN "pagado";--> statement-breakpoint
ALTER TABLE "agencias" ADD CONSTRAINT "agencias_ruc_unique" UNIQUE("ruc");