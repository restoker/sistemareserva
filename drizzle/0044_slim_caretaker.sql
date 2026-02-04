ALTER TABLE "producto" ALTER COLUMN "lugarVenta" SET DATA TYPE text;--> statement-breakpoint
DROP TYPE "public"."lugar_venta";--> statement-breakpoint
CREATE TYPE "public"."lugar_venta" AS ENUM('botica', 'restaurante', 'bar', 'lavanderia', 'market');--> statement-breakpoint
ALTER TABLE "producto" ALTER COLUMN "lugarVenta" SET DATA TYPE "public"."lugar_venta" USING "lugarVenta"::"public"."lugar_venta";--> statement-breakpoint
ALTER TABLE "producto" ADD COLUMN "created_at" timestamp with time zone DEFAULT now();--> statement-breakpoint
ALTER TABLE "producto" ADD COLUMN "createdByUserId" text;--> statement-breakpoint
ALTER TABLE "producto" ADD COLUMN "modifiedByUserId" text;--> statement-breakpoint
ALTER TABLE "producto" ADD CONSTRAINT "producto_createdByUserId_user_id_fk" FOREIGN KEY ("createdByUserId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "producto" ADD CONSTRAINT "producto_modifiedByUserId_user_id_fk" FOREIGN KEY ("modifiedByUserId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;