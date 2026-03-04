CREATE TABLE "comprobantePago" (
	"id" serial PRIMARY KEY NOT NULL,
	"numero" text NOT NULL,
	"monto" real NOT NULL,
	"estado" boolean DEFAULT true,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now(),
	"createdByUserId" text,
	"tipoComprobantePagoId" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "comprobantePago" ADD CONSTRAINT "comprobantePago_createdByUserId_user_id_fk" FOREIGN KEY ("createdByUserId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "comprobantePago" ADD CONSTRAINT "comprobantePago_tipoComprobantePagoId_tipoComprobantePago_id_fk" FOREIGN KEY ("tipoComprobantePagoId") REFERENCES "public"."tipoComprobantePago"("id") ON DELETE no action ON UPDATE no action;