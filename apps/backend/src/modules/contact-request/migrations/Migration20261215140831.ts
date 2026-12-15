import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261215140831 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "contact_request" drop constraint if exists "contact_request_reference_unique";`);
    this.addSql(`create table if not exists "contact_request" ("id" text not null, "reference" text not null, "topic" text not null, "details" jsonb null, "message" text not null, "title" text null, "first_name" text not null, "last_name" text not null, "email" text not null, "phone" text null, "contact_method" text not null default 'email', "slot" text null, "locale" text null, "country_code" text null, "status" text check ("status" in ('new', 'in_progress', 'closed')) not null default 'new', "consent_at" timestamptz not null, "metadata" jsonb null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "contact_request_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_contact_request_reference_unique" ON "contact_request" ("reference") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_contact_request_deleted_at" ON "contact_request" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "contact_request" cascade;`);
  }

}
