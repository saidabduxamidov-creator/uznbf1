/**
 * UZNBF database schema (PostgreSQL).
 *
 * Editable site content is stored as a typed JSON document (`data`) next to a
 * few indexed columns used for sorting / filtering. The document shapes are
 * the content types in src/content/types.ts, so the public site renders
 * database content with the same components it always used.
 */
import { sql } from "drizzle-orm";
import {
  boolean,
  customType,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer; driverData: Buffer | Uint8Array }>({
  dataType: () => "bytea",
  fromDriver: (v) => (Buffer.isBuffer(v) ? v : Buffer.from(v)),
});

const now = () => timestamp({ withTimezone: true }).notNull().defaultNow();

/* ------------------------------------------------------------------ Admin */

export const adminUsers = pgTable("admin_users", {
  id: uuid().primaryKey().defaultRandom(),
  email: text().notNull().unique(),
  name: text().notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text().$type<"admin" | "editor">().notNull().default("editor"),
  active: boolean().notNull().default(true),
  createdAt: now(),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
});

export const sessions = pgTable(
  "sessions",
  {
    /** SHA-256 of the session token; the raw token only lives in the cookie. */
    id: text().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => adminUsers.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: now(),
    userAgent: text("user_agent"),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

/** Throttling for logins and public form submissions. */
export const rateLimits = pgTable("rate_limits", {
  key: text().primaryKey(),
  count: integer().notNull().default(0),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull().defaultNow(),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
});

export const auditLog = pgTable(
  "audit_log",
  {
    id: serial().primaryKey(),
    userId: uuid("user_id").references(() => adminUsers.id, { onDelete: "set null" }),
    userName: text("user_name"),
    action: text().notNull(),
    entity: text().notNull(),
    entityId: text("entity_id"),
    summary: text(),
    createdAt: now(),
  },
  (t) => [index("audit_created_idx").on(t.createdAt)],
);

/* ------------------------------------------------------------------ Files */

/**
 * Uploaded files. The bytes live either on disk (`storagePath`, relative to
 * MEDIA_DIR) or in the database (`data`, for hosts without a persistent disk).
 */
export const media = pgTable(
  "media",
  {
    id: uuid().primaryKey().defaultRandom(),
    filename: text().notNull(),
    mime: text().notNull(),
    size: integer().notNull(),
    width: integer(),
    height: integer(),
    data: bytea(),
    storagePath: text("storage_path"),
    createdAt: now(),
    uploadedBy: uuid("uploaded_by").references(() => adminUsers.id, { onDelete: "set null" }),
  },
  (t) => [index("media_created_idx").on(t.createdAt)],
);

/* ---------------------------------------------------------------- Content */

export const settings = pgTable("settings", {
  key: text().primaryKey(),
  value: jsonb().notNull(),
  updatedAt: now(),
});

export const leaders = pgTable("leaders", {
  slug: text().primaryKey(),
  role: text().notNull(),
  sortOrder: integer("sort_order").notNull(),
  published: boolean().notNull().default(false),
  data: jsonb().notNull(),
  updatedAt: now(),
});

export const competitions = pgTable(
  "competitions",
  {
    id: uuid().primaryKey().defaultRandom(),
    slug: text().notNull().unique(),
    startDate: date("start_date"),
    featured: boolean().notNull().default(false),
    published: boolean().notNull().default(false),
    data: jsonb().notNull(),
    createdAt: now(),
    updatedAt: now(),
    /** Set when moved to the trash; trashed rows never reach the public site. */
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [index("competitions_start_idx").on(t.startDate)],
);

export const athletes = pgTable("athletes", {
  id: uuid().primaryKey().defaultRandom(),
  slug: text().notNull().unique(),
  sortOrder: integer("sort_order").notNull().default(0),
  published: boolean().notNull().default(false),
  data: jsonb().notNull(),
  createdAt: now(),
  updatedAt: now(),
  /** Set when moved to the trash; trashed rows never reach the public site. */
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
});

export const news = pgTable(
  "news",
  {
    id: uuid().primaryKey().defaultRandom(),
    slug: text().notNull().unique(),
    date: date(),
    published: boolean().notNull().default(false),
    data: jsonb().notNull(),
    createdAt: now(),
    updatedAt: now(),
    /** Set when moved to the trash; trashed rows never reach the public site. */
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [index("news_date_idx").on(t.date)],
);

export const regions = pgTable("regions", {
  slug: text().primaryKey(),
  sortOrder: integer("sort_order").notNull(),
  data: jsonb().notNull(),
  updatedAt: now(),
});

export const documents = pgTable("documents", {
  id: uuid().primaryKey().defaultRandom(),
  slug: text().notNull().unique(),
  sortOrder: integer("sort_order").notNull().default(0),
  published: boolean().notNull().default(true),
  data: jsonb().notNull(),
  createdAt: now(),
  updatedAt: now(),
  /** Set when moved to the trash; trashed rows never reach the public site. */
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
});

export const partners = pgTable("partners", {
  id: uuid().primaryKey().defaultRandom(),
  slug: text().notNull().unique(),
  sortOrder: integer("sort_order").notNull().default(0),
  published: boolean().notNull().default(true),
  data: jsonb().notNull(),
  createdAt: now(),
  updatedAt: now(),
  /** Set when moved to the trash; trashed rows never reach the public site. */
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
});

export const videos = pgTable(
  "videos",
  {
    id: uuid().primaryKey().defaultRandom(),
    slug: text().notNull().unique(),
    date: date(),
    published: boolean().notNull().default(false),
    data: jsonb().notNull(),
    createdAt: now(),
    updatedAt: now(),
    /** Set when moved to the trash; trashed rows never reach the public site. */
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [index("videos_date_idx").on(t.date)],
);

/* ------------------------------------------------------- Members & inbox */

export type ApplicationStatus = "new" | "reviewing" | "approved" | "rejected";

export const applications = pgTable(
  "membership_applications",
  {
    id: uuid().primaryKey().defaultRandom(),
    reference: text().notNull().unique(),
    type: text().$type<"individual" | "collective">().notNull(),
    status: text().$type<ApplicationStatus>().notNull().default("new"),
    locale: text().notNull().default("uz"),
    /** Person's full name, or the organisation name for collective members. */
    name: text().notNull(),
    contactPerson: text("contact_person"),
    birthDate: date("birth_date"),
    phone: text().notNull(),
    email: text().notNull(),
    region: text().notNull(),
    role: text(),
    orgType: text("org_type"),
    club: text(),
    experience: text(),
    message: text(),
    adminNotes: text("admin_notes"),
    memberId: uuid("member_id"),
    reviewedBy: text("reviewed_by"),
    createdAt: now(),
    updatedAt: now(),
  },
  (t) => [index("applications_status_idx").on(t.status), index("applications_created_idx").on(t.createdAt)],
);

export type MemberStatus = "active" | "suspended" | "left";

export const members = pgTable(
  "members",
  {
    id: uuid().primaryKey().defaultRandom(),
    /** Sequential number shown as UZNBF-000123. */
    number: serial().notNull(),
    type: text().$type<"individual" | "collective">().notNull(),
    status: text().$type<MemberStatus>().notNull().default("active"),
    name: text().notNull(),
    contactPerson: text("contact_person"),
    birthDate: date("birth_date"),
    phone: text(),
    email: text(),
    region: text().notNull(),
    role: text(),
    club: text(),
    notes: text(),
    joinedAt: date("joined_at").notNull().default(sql`CURRENT_DATE`),
    applicationId: uuid("application_id"),
    createdAt: now(),
    updatedAt: now(),
  },
  (t) => [uniqueIndex("members_number_idx").on(t.number), index("members_region_idx").on(t.region)],
);

export type MessageStatus = "new" | "read" | "archived";

export const messages = pgTable(
  "contact_messages",
  {
    id: uuid().primaryKey().defaultRandom(),
    reference: text().notNull().unique(),
    status: text().$type<MessageStatus>().notNull().default("new"),
    locale: text().notNull().default("uz"),
    name: text().notNull(),
    email: text().notNull(),
    phone: text(),
    topic: text().notNull(),
    message: text().notNull(),
    adminNotes: text("admin_notes"),
    createdAt: now(),
  },
  (t) => [index("messages_status_idx").on(t.status)],
);
