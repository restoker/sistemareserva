CREATE TABLE "adelantoHabitacion" (
	"id" text PRIMARY KEY NOT NULL,
	"monto" real NOT NULL,
	"descripcion" text NOT NULL,
	"activo" boolean DEFAULT true,
	"createdAt" timestamp with time zone DEFAULT now(),
	"cajaId" text NOT NULL,
	"roomId" text NOT NULL,
	"createdByUserId" text,
	"tipoPagoId" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "adelantoHabitacion" ADD CONSTRAINT "adelantoHabitacion_cajaId_caja_id_fk" FOREIGN KEY ("cajaId") REFERENCES "public"."caja"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "adelantoHabitacion" ADD CONSTRAINT "adelantoHabitacion_roomId_habitacion_id_fk" FOREIGN KEY ("roomId") REFERENCES "public"."habitacion"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "adelantoHabitacion" ADD CONSTRAINT "adelantoHabitacion_createdByUserId_user_id_fk" FOREIGN KEY ("createdByUserId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "adelantoHabitacion" ADD CONSTRAINT "adelantoHabitacion_tipoPagoId_tipoPago_id_fk" FOREIGN KEY ("tipoPagoId") REFERENCES "public"."tipoPago"("id") ON DELETE no action ON UPDATE no action;