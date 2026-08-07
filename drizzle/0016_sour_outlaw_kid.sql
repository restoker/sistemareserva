CREATE TYPE "public"."genero" AS ENUM('M', 'F');--> statement-breakpoint
ALTER TABLE "huesped" ALTER COLUMN "id" SET DATA TYPE integer;--> statement-breakpoint
ALTER TABLE "huesped" ALTER COLUMN "id" ADD GENERATED ALWAYS AS IDENTITY (sequence name "huesped_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1);--> statement-breakpoint
ALTER TABLE "huesped" ADD COLUMN "edad" integer NOT NULL;--> statement-breakpoint
ALTER TABLE "huesped" ADD COLUMN "genero" "genero" NOT NULL;--> statement-breakpoint
ALTER TABLE "huesped" ADD CONSTRAINT "huesped_numeroDocumento_unique" UNIQUE("numeroDocumento");