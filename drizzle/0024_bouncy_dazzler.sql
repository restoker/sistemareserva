ALTER TABLE "temporalInfoHuesped" ADD COLUMN "motivoViaje" text;--> statement-breakpoint
ALTER TABLE "temporalInfoHuesped" ADD COLUMN "destino" text;--> statement-breakpoint
ALTER TABLE "temporalInfoHuesped" ADD COLUMN "medioTransporte" text;--> statement-breakpoint
ALTER TABLE "temporalInfoHuesped" ADD COLUMN "documentoAdjunto" text;--> statement-breakpoint
ALTER TABLE "temporalInfoHuesped" ADD COLUMN "numeroPersona" integer DEFAULT 1;--> statement-breakpoint
ALTER TABLE "temporalInfoHuesped" ADD COLUMN "tokenId" text;