ALTER TABLE "responses" DROP CONSTRAINT IF EXISTS "responses_invite_id_invites_id_fk";--> statement-breakpoint
ALTER TABLE "responses" DROP COLUMN "invite_id";--> statement-breakpoint
DROP TABLE "invites";--> statement-breakpoint
DROP TYPE "public"."invite_status";
