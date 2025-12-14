ALTER TABLE "producto" ALTER COLUMN "stock" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "adicional" ADD COLUMN "isActive" boolean DEFAULT true;--> statement-breakpoint
ALTER TABLE "huesped" ADD COLUMN "saldo" real DEFAULT 0;--> statement-breakpoint
ALTER TABLE "producto" ADD COLUMN "isBotica" boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE "producto" ADD COLUMN "isRestaurante" boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE "producto" ADD COLUMN "isMarket" boolean DEFAULT false;--> statement-breakpoint
CREATE INDEX "huesped_numeroDocumento" ON "huesped" USING btree ("numeroDocumento");--> statement-breakpoint
ALTER TABLE "huesped" ADD CONSTRAINT "huesped_numeroDocumento_unique" UNIQUE("numeroDocumento");--> statement-breakpoint
ALTER TABLE "huesped" ADD CONSTRAINT "huesped_telefono_unique" UNIQUE("telefono");--> statement-breakpoint
ALTER TABLE "huesped" ADD CONSTRAINT "huesped_email_unique" UNIQUE("email");--> statement-breakpoint
ALTER TABLE "tipo_habitacion" ADD CONSTRAINT "tipo_habitacion_nombre_unique" UNIQUE("nombre");