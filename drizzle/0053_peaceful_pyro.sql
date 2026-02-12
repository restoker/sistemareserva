ALTER TABLE "empresa" DROP CONSTRAINT "empresa_ruc_unique";--> statement-breakpoint
ALTER TABLE "empresa" ADD CONSTRAINT "empresa_direccion_unique" UNIQUE("direccion");