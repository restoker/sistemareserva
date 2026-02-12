ALTER TABLE "empresa" ALTER COLUMN "ruc" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "empresa" ALTER COLUMN "direccion" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "empresa" ALTER COLUMN "telefono" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "empresa" ADD COLUMN "lugar" text NOT NULL;--> statement-breakpoint
ALTER TABLE "empresa" ADD COLUMN "igv" real NOT NULL;--> statement-breakpoint
ALTER TABLE "empresa" ADD COLUMN "usuarioSol" text NOT NULL;--> statement-breakpoint
ALTER TABLE "empresa" ADD COLUMN "claveSol" text NOT NULL;--> statement-breakpoint
ALTER TABLE "empresa" ADD COLUMN "passwordCertificado" text;--> statement-breakpoint
ALTER TABLE "empresa" ADD COLUMN "produccion" boolean DEFAULT false;