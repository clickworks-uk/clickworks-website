CREATE TYPE "public"."agent_run_status" AS ENUM('thinking', 'waiting', 'done', 'failed');--> statement-breakpoint
CREATE TYPE "public"."agent_step_kind" AS ENUM('read', 'write');--> statement-breakpoint
CREATE TYPE "public"."agent_step_state" AS ENUM('proposed', 'done', 'rejected', 'undone', 'failed');--> statement-breakpoint
CREATE TABLE "agent_runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" uuid NOT NULL,
	"asked_by_id" uuid,
	"goal" text NOT NULL,
	"status" "agent_run_status" DEFAULT 'thinking' NOT NULL,
	"summary" text,
	"error" text,
	"transcript" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "agent_steps" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"run_id" uuid NOT NULL,
	"ordinal" integer NOT NULL,
	"tool" text NOT NULL,
	"tool_use_id" text NOT NULL,
	"kind" "agent_step_kind" NOT NULL,
	"title" text NOT NULL,
	"detail" text,
	"input" jsonb NOT NULL,
	"state" "agent_step_state" DEFAULT 'proposed' NOT NULL,
	"result" text,
	"undo_ref" text,
	"decided_by_id" uuid,
	"decided_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "agent_runs" ADD CONSTRAINT "agent_runs_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_runs" ADD CONSTRAINT "agent_runs_asked_by_id_users_id_fk" FOREIGN KEY ("asked_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_steps" ADD CONSTRAINT "agent_steps_run_id_agent_runs_id_fk" FOREIGN KEY ("run_id") REFERENCES "public"."agent_runs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "agent_steps" ADD CONSTRAINT "agent_steps_decided_by_id_users_id_fk" FOREIGN KEY ("decided_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "agent_runs_client_idx" ON "agent_runs" USING btree ("client_id");--> statement-breakpoint
CREATE INDEX "agent_runs_created_idx" ON "agent_runs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "agent_steps_run_idx" ON "agent_steps" USING btree ("run_id");--> statement-breakpoint
CREATE UNIQUE INDEX "agent_steps_order_idx" ON "agent_steps" USING btree ("run_id","ordinal");