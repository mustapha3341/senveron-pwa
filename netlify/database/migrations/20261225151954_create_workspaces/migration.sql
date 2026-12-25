CREATE TABLE "workspaces" (
	"owner_id" text PRIMARY KEY,
	"revision" integer DEFAULT 0 NOT NULL,
	"devices" jsonb NOT NULL,
	"days" jsonb NOT NULL
);
