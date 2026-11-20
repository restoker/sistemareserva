ALTER TABLE "comprobantePago" ADD COLUMN "hash" text;--> statement-breakpoint
ALTER TABLE "comprobantePago" ADD COLUMN "xml" text;--> statement-breakpoint
ALTER TABLE "comprobantePago" ADD COLUMN "cdr" text;--> statement-breakpoint
ALTER TABLE "comprobantePago" ADD COLUMN "sunat_code" text;--> statement-breakpoint
ALTER TABLE "comprobantePago" ADD COLUMN "estado_sunat" text;--> statement-breakpoint
ALTER TABLE "comprobantePago" ADD COLUMN "tipo_operacion" text;--> statement-breakpoint
ALTER TABLE "comprobantePago" ADD COLUMN "moneda" text;--> statement-breakpoint
ALTER TABLE "empresa" ADD COLUMN "ubigeo" text;--> statement-breakpoint
ALTER TABLE "empresa" ADD COLUMN "provincia" text;--> statement-breakpoint
ALTER TABLE "empresa" ADD COLUMN "distrito" text;--> statement-breakpoint
ALTER TABLE "empresa" ADD COLUMN "departamento" text;