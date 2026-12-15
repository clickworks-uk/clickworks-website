CREATE TYPE "public"."client_kind" AS ENUM('client', 'house');--> statement-breakpoint
CREATE TYPE "public"."meta_account_kind" AS ENUM('facebook_page', 'instagram');--> statement-breakpoint
CREATE TABLE "meta_accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" uuid NOT NULL,
	"kind" "meta_account_kind" NOT NULL,
	"account_id" text NOT NULL,
	"name" text NOT NULL,
	"access_token_encrypted" text NOT NULL,
	"connected_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "clients" ADD COLUMN "kind" "client_kind" DEFAULT 'client' NOT NULL;--> statement-breakpoint
ALTER TABLE "meta_accounts" ADD CONSTRAINT "meta_accounts_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "meta_client_account_idx" ON "meta_accounts" USING btree ("client_id","account_id");