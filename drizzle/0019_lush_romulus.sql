ALTER TABLE "procesoScanner" DROP CONSTRAINT "procesoScanner_numeroProceso_unique";--> statement-breakpoint
ALTER TABLE "procesoScanner" ADD COLUMN "nombre" text NOT NULL;--> statement-breakpoint
ALTER TABLE "procesoScanner" ADD COLUMN "apellidos" text NOT NULL;--> statement-breakpoint
ALTER TABLE "procesoScanner" ADD COLUMN "numeroDocumento" text NOT NULL;--> statement-breakpoint
ALTER TABLE "procesoScanner" ADD COLUMN "tipoDocumentoId" text NOT NULL;--> statement-breakpoint
ALTER TABLE "procesoScanner" ADD COLUMN "telefono" text NOT NULL;--> statement-breakpoint
ALTER TABLE "procesoScanner" ADD COLUMN "email" text;--> statement-breakpoint
ALTER TABLE "procesoScanner" ADD COLUMN "direccion" text;--> statement-breakpoint
ALTER TABLE "procesoScanner" ADD COLUMN "pais" text;--> statement-breakpoint
ALTER TABLE "procesoScanner" ADD COLUMN "edad" integer NOT NULL;--> statement-breakpoint
ALTER TABLE "procesoScanner" ADD COLUMN "genero" text NOT NULL;--> statement-breakpoint
ALTER TABLE "procesoScanner" ADD COLUMN "firma" text NOT NULL;--> statement-breakpoint
ALTER TABLE "procesoScanner" ADD COLUMN "firmaRecepcionista" text NOT NULL;--> statement-breakpoint
ALTER TABLE "procesoScanner" DROP COLUMN "numeroProceso";