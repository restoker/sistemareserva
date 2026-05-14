ALTER TABLE "recojo" ADD COLUMN "precio" real NOT NULL;--> statement-breakpoint
ALTER TABLE "recojo" ADD COLUMN "isPaid" boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE "recojo" ADD COLUMN "observacion" text NOT NULL;--> statement-breakpoint
ALTER TABLE "recojo" ADD COLUMN "reservaId" text NOT NULL;--> statement-breakpoint
ALTER TABLE "recojo" ADD CONSTRAINT "recojo_reservaId_reserva_id_fk" FOREIGN KEY ("reservaId") REFERENCES "public"."reserva"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recojo" DROP COLUMN "cliente";