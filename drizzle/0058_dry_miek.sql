CREATE TYPE "public"."estado_egreso" AS ENUM('activo', 'anulado');--> statement-breakpoint
CREATE TYPE "public"."estado_ingreso" AS ENUM('activo', 'anulado');--> statement-breakpoint
ALTER TABLE "egreso" ADD COLUMN "estado" "estado_egreso" DEFAULT 'activo';--> statement-breakpoint
ALTER TABLE "ingreso" ADD COLUMN "estado" "estado_ingreso" DEFAULT 'activo';