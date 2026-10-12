CREATE TABLE "temporalInfoHuesped" (
	"id" text NOT NULL,
	"nombre" text NOT NULL,
	"apellidos" text NOT NULL,
	"numeroDocumento" text NOT NULL,
	"tipoDocumentoId" text NOT NULL,
	"telefono" text NOT NULL,
	"email" text NOT NULL,
	"direccion" text NOT NULL,
	"pais" text NOT NULL,
	"ciudad" text NOT NULL,
	"procedencia" text NOT NULL,
	"edad" integer NOT NULL,
	"genero" "genero" NOT NULL,
	"firma" text NOT NULL,
	"firmaRecepcionista" text NOT NULL,
	"roomId" text,
	"created_at" timestamp with time zone DEFAULT now(),
	"isActive" boolean DEFAULT true
);
--> statement-breakpoint
CREATE TABLE "tokenHuesped" (
	"id" text NOT NULL,
	"token" text NOT NULL,
	"expires" timestamp NOT NULL,
	"contador" integer DEFAULT 0,
	"maxPersonas" integer DEFAULT 1,
	"isActive" boolean DEFAULT true,
	"roomId" text,
	CONSTRAINT "tokenHuesped_id_token_pk" PRIMARY KEY("id","token")
);
--> statement-breakpoint
ALTER TABLE "temporalInfoHuesped" ADD CONSTRAINT "temporalInfoHuesped_roomId_habitacion_id_fk" FOREIGN KEY ("roomId") REFERENCES "public"."habitacion"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tokenHuesped" ADD CONSTRAINT "tokenHuesped_roomId_habitacion_id_fk" FOREIGN KEY ("roomId") REFERENCES "public"."habitacion"("id") ON DELETE cascade ON UPDATE no action;