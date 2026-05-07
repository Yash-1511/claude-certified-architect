import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

/* ============================================================
   better-auth core tables (do not rename; required by adapter)
   The admin plugin extends `user` with role / banned fields and
   `session` with impersonatedBy.
   ============================================================ */

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("emailVerified").notNull().default(false),
  image: text("image"),
  // admin plugin extensions
  role: text("role").default("user"),
  banned: boolean("banned").default(false),
  banReason: text("banReason"),
  banExpires: timestamp("banExpires"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expiresAt").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  impersonatedBy: text("impersonatedBy"),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
  refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
});

/* ============================================================
   App schema — exam attempts
   ============================================================ */

export const attempt = pgTable(
  "attempt",
  {
    id: text("id")
      .primaryKey()
      .default(sql`gen_random_uuid()::text`),
    userId: text("userId")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    setId: text("setId").notNull(),
    startedAt: timestamp("startedAt", { withTimezone: true })
      .notNull()
      .defaultNow(),
    completedAt: timestamp("completedAt", { withTimezone: true }),
    // shuffled question ids in display order
    questionOrder: jsonb("questionOrder").$type<number[]>().notNull(),
    // { [questionId]: 'A' | 'B' | 'C' | 'D' }
    answers: jsonb("answers")
      .$type<Record<number, "A" | "B" | "C" | "D">>()
      .notNull()
      .default(sql`'{}'::jsonb`),
    flagged: jsonb("flagged")
      .$type<number[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    scaledScore: integer("scaledScore"),
    correctCount: integer("correctCount"),
    totalCount: integer("totalCount"),
    passed: boolean("passed"),
    timeSpentSecs: integer("timeSpentSecs"),
  },
  (t) => [
    index("attempt_user_idx").on(t.userId),
    index("attempt_user_set_idx").on(t.userId, t.setId),
    index("attempt_completed_idx").on(t.completedAt),
  ],
);

export type Attempt = typeof attempt.$inferSelect;
export type NewAttempt = typeof attempt.$inferInsert;
