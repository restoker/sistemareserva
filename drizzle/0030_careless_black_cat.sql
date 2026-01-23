ALTER TABLE "estadia" ALTER COLUMN "estadia" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "estadia" ALTER COLUMN "estadia" SET DEFAULT 'normal'::text;--> statement-breakpoint
DROP TYPE "public"."estado_estadia";--> statement-breakpoint
CREATE TYPE "public"."estado_estadia" AS ENUM('normal', 'cancelada');--> statement-breakpoint
ALTER TABLE "estadia" ALTER COLUMN "estadia" SET DEFAULT 'normal'::"public"."estado_estadia";--> statement-breakpoint
ALTER TABLE "estadia" ALTER COLUMN "estadia" SET DATA TYPE "public"."estado_estadia" USING "estadia"::"public"."estado_estadia";