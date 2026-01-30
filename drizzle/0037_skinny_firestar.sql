ALTER TABLE "producto" RENAME COLUMN "precio" TO "precioVenta";--> statement-breakpoint
ALTER TABLE "producto" ADD COLUMN "precioCompra" real NOT NULL;--> statement-breakpoint
ALTER TABLE "categoria_producto" DROP COLUMN "imagen";