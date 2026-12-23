import { sql } from "drizzle-orm";
import {
  check,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const guides = pgTable("guides", {
  id: text("id").primaryKey(),
  sortOrder: integer("sort_order").notNull().default(0),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  category: text("category").$type<Category>().notNull(),
  difficulty: text("difficulty").$type<Difficulty>().notNull(),
  timeEstimate: text("time_estimate").notNull(),
  modelPath: text("model_path").notNull(),
  parts: jsonb("parts").$type<PartName[]>().notNull(),
  tools: jsonb("tools").$type<string[]>().notNull(),
  overview: jsonb("overview")
    .$type<{ position: Vec3; target: Vec3 }>()
    .notNull(),
  explode: jsonb("explode").$type<Partial<Record<PartName, Vec3>>>().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const steps = pgTable(
  "steps",
  {
    guideId: text("guide_id")
      .notNull()
      .references(() => guides.id, { onDelete: "cascade" }),
    position: integer("position").notNull(), // 1, 2, 3... the step's number inside its guide
    title: text("title").notNull(),
    description: text("description").notNull(),
    tools: jsonb("tools").$type<string[]>().notNull(),
    highlight: jsonb("highlight").$type<PartName[]>().notNull(),
    cameraPosition: jsonb("camera_position").$type<Vec3>(), // null = use the guide's overview
    cameraTarget: jsonb("camera_target").$type<Vec3>(),
    fallbackImage: text("fallback_image").notNull(),
  },
  (table) => [primaryKey({ columns: [table.guideId, table.position] })],
);

// ---- Per-visitor data. user_id is the id from the verified sign-in token (the "sub" claim).
// There is deliberately no foreign key to the sign-in service's own tables: that schema belongs to
// the service, and a link across it would break whenever it changes. Deleting an account therefore
// has to delete these rows explicitly (Part 3 does that).

export const userProgress = pgTable(
  "user_progress",
  {
    userId: text("user_id").notNull(),
    guideId: text("guide_id")
      .notNull()
      .references(() => guides.id, { onDelete: "cascade" }),
    step: integer("step").notNull(), // the step the visitor was last on, counting from 1
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.guideId] }),
    check("user_progress_step_positive", sql`${table.step} >= 1`),
  ],
);

export const favorites = pgTable(
  "favorites",
  {
    userId: text("user_id").notNull(),
    guideId: text("guide_id")
      .notNull()
      .references(() => guides.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.guideId] })],
);
