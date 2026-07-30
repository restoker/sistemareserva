ALTER TABLE "huesped" DROP CONSTRAINT "huesped_numeroDocumento_unique";--> statement-breakpoint
ALTER TABLE "huesped" DROP CONSTRAINT "huesped_email_unique";--> statement-breakpoint
ALTER TABLE "estadia" DROP CONSTRAINT "estadia_huespedId_huesped_id_fk";
--> statement-breakpoint
ALTER TABLE "huesped" ADD COLUMN "times" integer DEFAULT 0;--> statement-breakpoint
ALTER TABLE "huesped" ADD COLUMN "estadiaId" text NOT NULL;--> statement-breakpoint
ALTER TABLE "huesped" ADD CONSTRAINT "huesped_estadiaId_estadia_id_fk" FOREIGN KEY ("estadiaId") REFERENCES "public"."estadia"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "estadia" DROP COLUMN "huespedId";