ALTER TABLE "comprobanteHabitacion" RENAME TO "habitacionAlquiler";--> statement-breakpoint
ALTER TABLE "adicional" DROP CONSTRAINT "adicional_habitacionAlquilerId_comprobanteHabitacion_id_fk";
--> statement-breakpoint
ALTER TABLE "habitacionAlquiler" DROP CONSTRAINT "comprobanteHabitacion_habitacionId_habitacion_id_fk";
--> statement-breakpoint
ALTER TABLE "habitacionAlquiler" DROP CONSTRAINT "comprobanteHabitacion_comprobantePagoId_comprobantePago_id_fk";
--> statement-breakpoint
ALTER TABLE "habitacionAlquiler" DROP CONSTRAINT "comprobanteHabitacion_createdByUserId_user_id_fk";
--> statement-breakpoint
ALTER TABLE "adicional" ADD CONSTRAINT "adicional_habitacionAlquilerId_habitacionAlquiler_id_fk" FOREIGN KEY ("habitacionAlquilerId") REFERENCES "public"."habitacionAlquiler"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "habitacionAlquiler" ADD CONSTRAINT "habitacionAlquiler_habitacionId_habitacion_id_fk" FOREIGN KEY ("habitacionId") REFERENCES "public"."habitacion"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "habitacionAlquiler" ADD CONSTRAINT "habitacionAlquiler_comprobantePagoId_comprobantePago_id_fk" FOREIGN KEY ("comprobantePagoId") REFERENCES "public"."comprobantePago"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "habitacionAlquiler" ADD CONSTRAINT "habitacionAlquiler_createdByUserId_user_id_fk" FOREIGN KEY ("createdByUserId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;