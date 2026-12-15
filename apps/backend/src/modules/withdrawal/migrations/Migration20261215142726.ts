import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261215142726 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table if not exists "withdrawal_request" ("id" text not null, "order_display_id" text not null, "order_id" text null, "email" text not null, "name" text not null, "address" text null, "items_text" text null, "received_at" timestamptz null, "message" text null, "locale" text null, "status" text check ("status" in ('received', 'in_progress', 'refunded', 'rejected')) not null default 'received', "metadata" jsonb null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "withdrawal_request_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_withdrawal_request_deleted_at" ON "withdrawal_request" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "withdrawal_request" cascade;`);
  }

}
