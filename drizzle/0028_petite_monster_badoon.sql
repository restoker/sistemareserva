ALTER TABLE "estadia" DROP CONSTRAINT "estadia_userId_user_id_fk";
--> statement-breakpoint
ALTER TABLE "estadia" ADD COLUMN "createdByUserId" text;--> statement-breakpoint
ALTER TABLE "estadia" ADD COLUMN "modifiedByUserId" text;--> statement-breakpoint
ALTER TABLE "estadia" ADD CONSTRAINT "estadia_createdByUserId_user_id_fk" FOREIGN KEY ("createdByUserId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "estadia" ADD CONSTRAINT "estadia_modifiedByUserId_user_id_fk" FOREIGN KEY ("modifiedByUserId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "estadia" DROP COLUMN "userId";