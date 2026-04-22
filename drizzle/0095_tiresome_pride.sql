CREATE TYPE "public"."estado_compra" AS ENUM('pagado', 'pendiente');--> statement-breakpoint
ALTER TABLE "compras" ADD COLUMN "estado" "estado_compra" DEFAULT 'pendiente';