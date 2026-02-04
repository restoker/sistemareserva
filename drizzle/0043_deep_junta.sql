CREATE TYPE "public"."lugar_venta" AS ENUM('botica', 'restaurante', 'bar', 'lavanderia', 'gimnasio', 'farmacia');--> statement-breakpoint
ALTER TABLE "producto" ADD COLUMN "lugarVenta" "lugar_venta" NOT NULL;--> statement-breakpoint
ALTER TABLE "producto" ADD COLUMN "imagen" text;--> statement-breakpoint
ALTER TABLE "producto" ADD COLUMN "proveedorId" text NOT NULL;--> statement-breakpoint
ALTER TABLE "producto" ADD CONSTRAINT "producto_proveedorId_proveedores_id_fk" FOREIGN KEY ("proveedorId") REFERENCES "public"."proveedores"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "producto" DROP COLUMN "isBotica";--> statement-breakpoint
ALTER TABLE "producto" DROP COLUMN "isRestaurante";--> statement-breakpoint
ALTER TABLE "producto" DROP COLUMN "isMarket";--> statement-breakpoint
ALTER TABLE "producto" DROP COLUMN "isBar";