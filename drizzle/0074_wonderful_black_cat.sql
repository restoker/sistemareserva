CREATE TYPE "public"."estado_caja" AS ENUM('abierto', 'cerrado');--> statement-breakpoint
ALTER TABLE "caja" ALTER COLUMN "estado" SET DEFAULT 'cerrado'::"public"."estado_caja";--> statement-breakpoint
ALTER TABLE "caja" ALTER COLUMN "estado" SET DATA TYPE "public"."estado_caja" USING "estado"::"public"."estado_caja";