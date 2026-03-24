CREATE TABLE "comprobanteHabitacion" (
	"id" text PRIMARY KEY NOT NULL,
	"habitacionId" integer NOT NULL,
	"total" real NOT NULL,
	"montoCorriente" real NOT NULL,
	"descuento" real NOT NULL,
	"comprobantePagoId" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now(),
	"createdByUserId" text
);
--> statement-breakpoint
ALTER TABLE "adicional" ADD COLUMN "habitacionAlquilerId" text;--> statement-breakpoint
ALTER TABLE "comprobanteHabitacion" ADD CONSTRAINT "comprobanteHabitacion_habitacionId_habitacion_id_fk" FOREIGN KEY ("habitacionId") REFERENCES "public"."habitacion"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comprobanteHabitacion" ADD CONSTRAINT "comprobanteHabitacion_comprobantePagoId_comprobantePago_id_fk" FOREIGN KEY ("comprobantePagoId") REFERENCES "public"."comprobantePago"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comprobanteHabitacion" ADD CONSTRAINT "comprobanteHabitacion_createdByUserId_user_id_fk" FOREIGN KEY ("createdByUserId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "adicional" ADD CONSTRAINT "adicional_habitacionAlquilerId_comprobanteHabitacion_id_fk" FOREIGN KEY ("habitacionAlquilerId") REFERENCES "public"."comprobanteHabitacion"("id") ON DELETE no action ON UPDATE no action;