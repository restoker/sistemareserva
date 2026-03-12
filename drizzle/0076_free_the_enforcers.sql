ALTER TABLE "caja" ALTER COLUMN "fecha_apertura" SET DEFAULT now();--> statement-breakpoint
ALTER TABLE "caja" ALTER COLUMN "fecha_apertura" DROP NOT NULL;